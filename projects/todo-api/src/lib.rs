use std::{collections::HashMap, sync::{Arc, Mutex}};

use axum::{
    Json, Router,
    extract::{DefaultBodyLimit, Path, Query, State, rejection::JsonRejection},
    http::StatusCode,
    response::{IntoResponse, Response},
    routing::{get, patch},
};
use serde_json::{Value, json};
use tokio_postgres::{Client, Row};

#[derive(Clone)]
pub enum Depo {
    Bellek(Arc<Mutex<Vec<Gorev>>>),
    Postgres(Arc<tokio::sync::Mutex<Client>>),
}

#[derive(Clone)]
pub struct Gorev {
    id: i64,
    baslik: String,
    bitti: bool,
}

impl Gorev {
    fn json(&self) -> Value {
        json!({"id": self.id, "baslik": self.baslik, "bitti": self.bitti})
    }
}

impl From<Row> for Gorev {
    fn from(satir: Row) -> Self {
        Self {
            id: satir.get("id"),
            baslik: satir.get("baslik"),
            bitti: satir.get("bitti"),
        }
    }
}

enum Hata {
    GecersizBaslik,
    GecersizSayfa,
    JsonGirdisi(StatusCode),
    Bulunamadi,
    Depo,
}

impl IntoResponse for Hata {
    fn into_response(self) -> Response {
        let (durum, mesaj) = match self {
            Self::GecersizSayfa => (StatusCode::BAD_REQUEST, "Sayfalama değerleri geçersiz."),
            Self::JsonGirdisi(durum) => (durum, "JSON gövdesi işlenemedi."),
            Self::GecersizBaslik => (StatusCode::BAD_REQUEST, "Başlık 1–120 karakter olmalı."),
            Self::Bulunamadi => (StatusCode::NOT_FOUND, "Görev bulunamadı."),
            Self::Depo => (StatusCode::INTERNAL_SERVER_ERROR, "Görev deposuna ulaşılamadı."),
        };
        (durum, Json(json!({"hata": mesaj}))).into_response()
    }
}

pub fn bellek() -> Depo {
    Depo::Bellek(Arc::new(Mutex::new(Vec::new())))
}

pub async fn postgres(istemci: Client) -> Result<Depo, tokio_postgres::Error> {
    istemci
        .batch_execute(include_str!("../schema.sql"))
        .await?;
    Ok(Depo::Postgres(Arc::new(tokio::sync::Mutex::new(istemci))))
}

pub fn uygulama(depo: Depo) -> Router {
    Router::new()
        .route("/canli", get(|| async { "yaşıyor" }))
        .route("/gorevler", get(listele).post(ekle))
        .route("/gorevler/{id}/tamamla", patch(tamamla))
        .layer(DefaultBodyLimit::max(32 * 1024))
        .with_state(depo)
}

fn sayfa(sorgu: &HashMap<String, String>, anahtar: &str, varsayilan: i64, sinir: std::ops::RangeInclusive<i64>) -> Result<i64, Hata> {
    match sorgu.get(anahtar) {
        None => Ok(varsayilan),
        Some(deger) => deger.parse().ok().filter(|deger| sinir.contains(deger)).ok_or(Hata::GecersizSayfa),
    }
}

async fn listele(
    State(depo): State<Depo>,
    Query(sorgu): Query<HashMap<String, String>>,
) -> Result<Json<Vec<Value>>, Hata> {
    let limit = sayfa(&sorgu, "limit", 50, 1..=100)?;
    let ofset = sayfa(&sorgu, "ofset", 0, 0..=10_000)?;
    let liste = match depo {
        Depo::Bellek(gorevler) => gorevler.lock().map_err(|_| Hata::Depo)?
            .iter().skip(ofset as usize).take(limit as usize).cloned().collect::<Vec<_>>(),
        Depo::Postgres(istemci) => istemci
            .lock().await
            .query("SELECT id, baslik, bitti FROM academy_todo ORDER BY id LIMIT $1 OFFSET $2", &[&limit, &ofset])
            .await
            .map_err(|_| Hata::Depo)?
            .into_iter()
            .map(Gorev::from)
            .collect(),
    };
    Ok(Json(liste.iter().map(Gorev::json).collect()))
}

async fn ekle(
    State(depo): State<Depo>,
    veri: Result<Json<Value>, JsonRejection>,
) -> Result<(StatusCode, Json<Value>), Hata> {
    let Json(veri) = veri.map_err(|hata| Hata::JsonGirdisi(hata.status()))?;
    let baslik = veri.get("baslik").and_then(Value::as_str).ok_or(Hata::GecersizBaslik)?.trim();
    if baslik.is_empty() || baslik.chars().count() > 120 {
        return Err(Hata::GecersizBaslik);
    }

    let gorev = match depo {
        Depo::Bellek(gorevler) => {
            let mut liste = gorevler.lock().map_err(|_| Hata::Depo)?;
            let id = liste.last().map_or(Some(1), |gorev| gorev.id.checked_add(1))
                .ok_or(Hata::Depo)?;
            let gorev = Gorev { id, baslik: baslik.to_owned(), bitti: false };
            liste.push(gorev.clone());
            gorev
        }
        Depo::Postgres(istemci) => istemci.lock().await
            .query_one(
                "INSERT INTO academy_todo (baslik) VALUES ($1) RETURNING id, baslik, bitti",
                &[&baslik],
            )
            .await
            .map(Gorev::from)
            .map_err(|_| Hata::Depo)?,
    };
    Ok((StatusCode::CREATED, Json(gorev.json())))
}

async fn tamamla(
    State(depo): State<Depo>,
    Path(id): Path<i64>,
) -> Result<Json<Value>, Hata> {
    let gorev = match depo {
        Depo::Bellek(gorevler) => {
            let mut liste = gorevler.lock().map_err(|_| Hata::Depo)?;
            let gorev = liste.iter_mut().find(|gorev| gorev.id == id).ok_or(Hata::Bulunamadi)?;
            gorev.bitti = true;
            gorev.clone()
        }
        Depo::Postgres(istemci) => {
            let mut istemci = istemci.lock().await;
            let islem = istemci.transaction().await.map_err(|_| Hata::Depo)?;
            let gorev = islem.query_opt(
                "UPDATE academy_todo SET bitti = TRUE WHERE id = $1 RETURNING id, baslik, bitti",
                &[&id],
            ).await.map_err(|_| Hata::Depo)?.map(Gorev::from).ok_or(Hata::Bulunamadi)?;
            islem.execute(
                "INSERT INTO academy_todo_olay (gorev_id) VALUES ($1) ON CONFLICT (gorev_id) DO NOTHING",
                &[&id],
            ).await.map_err(|_| Hata::Depo)?;
            islem.commit().await.map_err(|_| Hata::Depo)?;
            gorev
        }
    };
    Ok(Json(gorev.json()))
}
