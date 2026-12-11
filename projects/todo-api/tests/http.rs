use axum::{
    Router,
    body::{Body, to_bytes},
    http::{Request, StatusCode},
};
use serde_json::{Value, json};
use todo_api::{uygulama, bellek, postgres};
use tokio_postgres::NoTls;
use tower::ServiceExt;

async fn istek(app: &Router, yontem: &str, yol: &str, veri: Option<Value>) -> (StatusCode, Value) {
    let req = Request::builder().method(yontem).uri(yol).header("content-type", "application/json")
        .body(veri.map_or_else(Body::empty, |v| Body::from(v.to_string()))).unwrap();
    let yanit = app.clone().oneshot(req).await.unwrap();
    let durum = yanit.status();
    let ham = to_bytes(yanit.into_body(), 8192).await.unwrap();
    (durum, serde_json::from_slice(&ham).unwrap())
}

#[test]
fn http_akisi() {
    tokio::runtime::Builder::new_current_thread().build().unwrap().block_on(async {
        let app = uygulama(bellek());
        assert_eq!(istek(&app, "GET", "/gorevler", None).await, (StatusCode::OK, json!([])));
        let (durum, gorev) = istek(&app, "POST", "/gorevler", Some(json!({"baslik": "  Rust çalış  "}))).await;
        assert_eq!(durum, StatusCode::CREATED);
        assert_eq!(gorev, json!({"id": 1, "baslik": "Rust çalış", "bitti": false}));
        assert_eq!(istek(&app, "PATCH", "/gorevler/1/tamamla", None).await.1["bitti"], true);
        assert_eq!(istek(&app, "GET", "/gorevler", None).await.1[0]["bitti"], true);
        assert_eq!(istek(&app, "POST", "/gorevler", Some(json!({"baslik": " "}))).await.0, StatusCode::BAD_REQUEST);
        assert_eq!(istek(&app, "POST", "/gorevler", Some(json!({"baslik": "İkinci"}))).await.0, StatusCode::CREATED);
        let (kod, sayfa) = istek(&app, "GET", "/gorevler?limit=1&ofset=1", None).await;
        assert_eq!(kod, StatusCode::OK);
        assert_eq!(sayfa, json!([{"id":2,"baslik":"İkinci","bitti":false}]));
        assert_eq!(istek(&app, "GET", "/gorevler?limit=0", None).await.0, StatusCode::BAD_REQUEST);
        let buyuk = "a".repeat(33 * 1024);
        assert_eq!(istek(&app, "POST", "/gorevler", Some(json!({"baslik":buyuk}))).await.0, StatusCode::PAYLOAD_TOO_LARGE);
        assert_eq!(istek(&app, "PATCH", "/gorevler/99/tamamla", None).await.0, StatusCode::NOT_FOUND);
    });
}

#[test]
#[ignore = "TODO_TEST_DATABASE_URL ile ayrı bir test veritabanı gerektirir"]
fn postgres_kaliciligi() {
    let url = std::env::var("TODO_TEST_DATABASE_URL").expect("Test veritabanı adresi gerekli");
    tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap().block_on(async {
        async fn baglan(url: &str) -> Router {
            let (istemci, baglanti) = tokio_postgres::connect(url, NoTls).await.unwrap();
            tokio::spawn(async move { baglanti.await.unwrap(); });
            uygulama(postgres(istemci).await.unwrap())
        }
        let ilk = baglan(&url).await;
        let (durum, gorev) = istek(&ilk, "POST", "/gorevler", Some(json!({"baslik": "PostgreSQL kalıcılığı"}))).await;
        assert_eq!(durum, StatusCode::CREATED);
        let id = gorev["id"].as_i64().unwrap();
        assert_eq!(istek(&ilk, "PATCH", &format!("/gorevler/{id}/tamamla"), None).await.0, StatusCode::OK);
        assert_eq!(istek(&ilk, "PATCH", &format!("/gorevler/{id}/tamamla"), None).await.0, StatusCode::OK);
        drop(ilk);
        let tekrar = baglan(&url).await;
        let (kontrol, baglanti) = tokio_postgres::connect(&url, NoTls).await.unwrap();
        tokio::spawn(async move { baglanti.await.unwrap(); });
        let olay_sayisi: i64 = kontrol.query_one("SELECT COUNT(*) FROM academy_todo_olay WHERE gorev_id = $1", &[&id])
            .await.unwrap().get(0);
        assert_eq!(olay_sayisi, 1);
        let sonraki: i64 = kontrol.query_one("SELECT COUNT(*) FROM academy_todo WHERE id < $1", &[&id])
            .await.unwrap().get(0);
        let (_, liste) = istek(&tekrar, "GET", &format!("/gorevler?limit=1&ofset={sonraki}"), None).await;
        assert!(liste.as_array().unwrap().iter().any(|gorev| gorev["id"] == id
            && gorev["baslik"] == "PostgreSQL kalıcılığı" && gorev["bitti"] == true));
    });
}
