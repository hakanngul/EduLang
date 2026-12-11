use std::{fmt, sync::Mutex};

use actix_web::{HttpResponse, ResponseError, http::{StatusCode, header}, web};
use serde::{Deserialize, Serialize};

mod hotel;
pub use hotel::Otel;
use hotel::{Hata, Konaklama};

#[derive(Debug, Serialize)]
struct HataYaniti {
    hata: &'static str,
    mesaj: &'static str,
}

impl Hata {
    fn ayrinti(self) -> HataYaniti {
        let (hata, mesaj) = match self {
            Self::GecersizTarih => ("gecersiz_tarih", "Tarih gerçek bir YYYY-MM-DD günü olmalı."),
            Self::GecersizAralik => ("gecersiz_aralik", "Çıkış tarihi girişten sonra olmalı."),
            Self::EksikTarih => ("eksik_tarih", "Giriş ve çıkış birlikte verilmelidir."),
            Self::GecersizMisafir => ("gecersiz_misafir", "Misafir adı 1–80 karakter olmalı."),
            Self::OdaYok => ("oda_yok", "Oda bulunamadı."),
            Self::RezervasyonYok => ("rezervasyon_yok", "Rezervasyon bulunamadı."),
            Self::Cakisma => ("oda_dolu", "Oda belirtilen tarihlerde dolu."),
            Self::GecersizJson => ("gecersiz_json", "JSON gövdesi okunamadı veya alanları eksik."),
            Self::Sunucu => ("sunucu_hatasi", "Rezervasyon işlemi tamamlanamadı."),
        };
        HataYaniti { hata, mesaj }
    }
}

impl fmt::Display for Hata {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(self.ayrinti().mesaj)
    }
}

impl ResponseError for Hata {
    fn status_code(&self) -> StatusCode {
        match self {
            Self::GecersizTarih | Self::GecersizAralik | Self::EksikTarih
            | Self::GecersizMisafir | Self::GecersizJson => StatusCode::BAD_REQUEST,
            Self::OdaYok | Self::RezervasyonYok => StatusCode::NOT_FOUND,
            Self::Cakisma => StatusCode::CONFLICT,
            Self::Sunucu => StatusCode::INTERNAL_SERVER_ERROR,
        }
    }

    fn error_response(&self) -> HttpResponse {
        HttpResponse::build(self.status_code()).json(self.ayrinti())
    }
}

#[derive(Deserialize)]
struct TarihSorgusu {
    giris: Option<String>,
    cikis: Option<String>,
}

#[derive(Deserialize)]
struct YeniRezervasyon {
    oda_id: u32,
    misafir: String,
    giris: String,
    cikis: String,
}

async fn saglik() -> HttpResponse {
    HttpResponse::Ok().body("Otel API hazır")
}

async fn odalar(otel: web::Data<Mutex<Otel>>, sorgu: web::Query<TarihSorgusu>) -> Result<HttpResponse, Hata> {
    let tarih = match (&sorgu.giris, &sorgu.cikis) {
        (Some(giris), Some(cikis)) => Some(Konaklama::yeni(giris, cikis)?),
        (None, None) => None,
        _ => return Err(Hata::EksikTarih),
    };
    let odalar = otel.lock().map_err(|_| Hata::Sunucu)?.odalar(tarih.as_ref());
    Ok(HttpResponse::Ok().json(odalar))
}

async fn olustur(otel: web::Data<Mutex<Otel>>, girdi: web::Json<YeniRezervasyon>) -> Result<HttpResponse, Hata> {
    let konaklama = Konaklama::yeni(&girdi.giris, &girdi.cikis)?;
    let kayit = otel.lock().map_err(|_| Hata::Sunucu)?.olustur(girdi.oda_id, &girdi.misafir, konaklama)?;
    let konum = format!("/rezervasyonlar/{}", kayit.id);
    Ok(HttpResponse::Created().insert_header((header::LOCATION, konum)).json(kayit))
}

async fn getir(otel: web::Data<Mutex<Otel>>, id: web::Path<u64>) -> Result<HttpResponse, Hata> {
    let kayit = otel.lock().map_err(|_| Hata::Sunucu)?.getir(id.into_inner())?;
    Ok(HttpResponse::Ok().json(kayit))
}

async fn iptal(otel: web::Data<Mutex<Otel>>, id: web::Path<u64>) -> Result<HttpResponse, Hata> {
    otel.lock().map_err(|_| Hata::Sunucu)?.iptal(id.into_inner())?;
    Ok(HttpResponse::NoContent().finish())
}

pub fn rotalar(cfg: &mut web::ServiceConfig) {
    cfg.app_data(web::JsonConfig::default().limit(8 * 1024).error_handler(|hata, _| {
        match hata {
            actix_web::error::JsonPayloadError::OverflowKnownLength { .. }
            | actix_web::error::JsonPayloadError::Overflow { .. } => hata.into(),
            _ => Hata::GecersizJson.into(),
        }
    }))
    .route("/saglik", web::get().to(saglik))
    .route("/odalar", web::get().to(odalar))
    .service(web::scope("/rezervasyonlar")
        .route("", web::post().to(olustur))
        .service(web::resource("/{id}").route(web::get().to(getir)).route(web::delete().to(iptal))));
}

#[cfg(test)]
mod tests {
    use super::*;
    use actix_web::{App, test};

    #[derive(Serialize)]
    struct Girdi<'a> {
        oda_id: u32,
        misafir: &'a str,
        giris: &'a str,
        cikis: &'a str,
    }

    fn yeni<'a>(giris: &'a str, cikis: &'a str) -> Girdi<'a> {
        Girdi { oda_id: 101, misafir: "Ada Örnek", giris, cikis }
    }

    #[actix_web::test]
    async fn rezervasyon_cakisma_ve_iptal() {
        let otel = web::Data::new(Mutex::new(Otel::default()));
        let app = test::init_service(App::new().app_data(otel).configure(rotalar)).await;
        let post = |giris: &str, cikis: &str| {
            test::TestRequest::post().uri("/rezervasyonlar").set_json(yeni(giris, cikis)).to_request()
        };
        let yanit = test::call_service(&app, post("2027-07-01", "2027-07-04")).await;
        assert_eq!(yanit.status(), StatusCode::CREATED);
        assert_eq!(yanit.headers().get(header::LOCATION).unwrap().to_str().unwrap(), "/rezervasyonlar/1");

        assert_eq!(test::call_service(&app, post("2027-07-03", "2027-07-05")).await.status(), StatusCode::CONFLICT);
        assert_eq!(test::call_service(&app, post("2027-07-04", "2027-07-05")).await.status(), StatusCode::CREATED);

        let get = |url: &str| test::TestRequest::get().uri(url).to_request();
        let arama = "/odalar?giris=2027-07-01&cikis=2027-07-03";
        let govde = test::call_and_read_body(&app, get(arama)).await;
        assert_eq!(govde.as_ref(), r#"[{"id":102,"ad":"Bahçe"}]"#.as_bytes());

        let delete = || test::TestRequest::delete().uri("/rezervasyonlar/1").to_request();
        assert_eq!(test::call_service(&app, delete()).await.status(), StatusCode::NO_CONTENT);
        assert_eq!(test::call_service(&app, delete()).await.status(), StatusCode::NO_CONTENT);
        let iptal_kaydi = test::call_and_read_body(&app, get("/rezervasyonlar/1")).await;
        assert!(String::from_utf8_lossy(&iptal_kaydi).contains(r#""iptal_edildi":true"#));
        assert_eq!(test::call_service(&app, post("2027-07-01", "2027-07-03")).await.status(), StatusCode::CREATED);
    }

    #[actix_web::test]
    async fn hatali_istekler_ve_bilinmeyen_rezervasyon() {
        let otel = web::Data::new(Mutex::new(Otel::default()));
        let app = test::init_service(App::new().app_data(otel).configure(rotalar)).await;
        let get = |url: &str| test::TestRequest::get().uri(url).to_request();
        assert_eq!(test::call_service(&app, get("/odalar?giris=2027-07-01")).await.status(), StatusCode::BAD_REQUEST);
        assert_eq!(test::call_service(&app, get("/rezervasyonlar/99")).await.status(), StatusCode::NOT_FOUND);

        let post = |giris: &str, cikis: &str| {
            test::TestRequest::post().uri("/rezervasyonlar").set_json(yeni(giris, cikis)).to_request()
        };
        assert_eq!(test::call_service(&app, post("2027-02-29", "2027-03-02")).await.status(), StatusCode::BAD_REQUEST);
        assert_eq!(test::call_service(&app, post("2027-07-05", "2027-07-04")).await.status(), StatusCode::BAD_REQUEST);

        let istek = test::TestRequest::post().uri("/rezervasyonlar")
            .insert_header((header::CONTENT_TYPE, "application/json")).set_payload("{").to_request();
        let yanit = test::call_service(&app, istek).await;
        assert_eq!(yanit.status(), StatusCode::BAD_REQUEST);
        let govde = test::read_body(yanit).await;
        assert!(String::from_utf8_lossy(&govde).contains("gecersiz_json"));

        let istek = test::TestRequest::post().uri("/rezervasyonlar")
            .insert_header((header::CONTENT_TYPE, "application/json"))
            .set_payload("x".repeat(9 * 1024)).to_request();
        assert_eq!(test::call_service(&app, istek).await.status(), StatusCode::PAYLOAD_TOO_LARGE);
    }
}
