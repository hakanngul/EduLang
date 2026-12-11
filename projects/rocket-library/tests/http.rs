use rocket::{
    http::{ContentType, Header, Status},
    local::blocking::{Client, LocalResponse},
    serde::json::{Value, json},
};
use rocket_library::uygulama;

fn odunc_ver(istemci: &Client, kitap_id: u32, uye_id: u32) -> LocalResponse<'_> {
    istemci.post("/oduncler")
        .header(ContentType::JSON)
        .header(Header::new("X-Uye-Id", uye_id.to_string()))
        .body(format!(r#"{{"kitap_id":{kitap_id}}}"#))
        .dispatch()
}

#[test]
fn katalog_sorgusu_ve_kitap_yolu() {
    let istemci = Client::tracked(uygulama()).unwrap();
    let kitaplar = istemci.get("/kitaplar").dispatch().into_json::<Vec<Value>>().unwrap();
    assert_eq!(kitaplar.len(), 3);
    let kitap = istemci.get("/kitaplar/1").dispatch().into_json::<Value>().unwrap();
    assert_eq!(kitap["musait"], 2);
    assert_eq!(istemci.get("/kitaplar/99").dispatch().status(), Status::NotFound);
}

#[test]
fn odunc_alma_ve_iade_stogu_degistirir() {
    let istemci = Client::tracked(uygulama()).unwrap();
    let yeni = odunc_ver(&istemci, 2, 7);
    assert_eq!(yeni.status(), Status::Created);
    let yol = yeni.headers().get_one("Location").unwrap().to_owned();
    let odunc = yeni.into_json::<Value>().unwrap();
    assert_eq!(odunc["uye_id"], 7);
    let dolu = odunc_ver(&istemci, 2, 8);
    assert_eq!(dolu.status(), Status::Conflict);
    assert_eq!(dolu.into_json::<Value>().unwrap(), json!({"kod": "kopya_yok"}));
    let filtreli = istemci.get("/kitaplar?musait=true").dispatch().into_json::<Vec<Value>>().unwrap();
    assert_eq!(filtreli.len(), 2);

    let benim = istemci.get(yol.as_str()).header(Header::new("X-Uye-Id", "7")).dispatch();
    assert_eq!(benim.status(), Status::Ok);
    let baskasi = istemci.delete(yol.as_str()).header(Header::new("X-Uye-Id", "8")).dispatch();
    assert_eq!(baskasi.status(), Status::NotFound);
    let iade = istemci.delete(yol.as_str()).header(Header::new("X-Uye-Id", "7")).dispatch();
    assert_eq!(iade.status(), Status::NoContent);
    assert!(iade.into_string().unwrap_or_default().is_empty());
    assert_eq!(odunc_ver(&istemci, 2, 8).status(), Status::Created);
}

#[test]
fn ayni_uye_bos_kopya_varken_de_ikinci_oduncu_alamaz() {
    let istemci = Client::tracked(uygulama()).unwrap();
    assert_eq!(odunc_ver(&istemci, 1, 7).status(), Status::Created);
    let yanit = odunc_ver(&istemci, 1, 7);
    assert_eq!(yanit.status(), Status::Conflict);
    assert_eq!(yanit.into_json::<Value>().unwrap(), json!({"kod": "zaten_oduncte"}));
    assert_eq!(odunc_ver(&istemci, 1, 8).status(), Status::Created);
}

#[test]
fn eksik_uye_ve_bulunamayan_kitap() {
    let istemci = Client::tracked(uygulama()).unwrap();
    let uyelik_yok = istemci.post("/oduncler").header(ContentType::JSON)
        .body(r#"{"kitap_id":1}"#).dispatch();
    assert_eq!(uyelik_yok.status(), Status::BadRequest);
    assert_eq!(uyelik_yok.into_json::<Value>().unwrap(), json!({"kod": "gecersiz_uye"}));
    let cift_uye = istemci.post("/oduncler")
        .header(ContentType::JSON)
        .header(Header::new("X-Uye-Id", "7"))
        .header(Header::new("X-Uye-Id", "8"))
        .body(r#"{"kitap_id":1}"#)
        .dispatch();
    assert_eq!(cift_uye.status(), Status::BadRequest);
    assert_eq!(odunc_ver(&istemci, 99, 7).status(), Status::NotFound);
}
