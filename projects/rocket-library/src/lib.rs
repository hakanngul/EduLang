use std::{collections::BTreeMap, sync::Mutex};

use rocket::{
    Build, Rocket, State, delete, get, http::Status, post,
    request::{FromRequest, Outcome, Request},
    response::status::{Created, Custom},
    routes,
    serde::{Deserialize, Serialize, json::Json},
};

#[derive(Clone, Copy)]
struct Kitap {
    id: u32,
    ad: &'static str,
    kopya: u32,
}

const KITAPLAR: [Kitap; 3] = [
    Kitap { id: 1, ad: "Rust ile Programlama", kopya: 2 },
    Kitap { id: 2, ad: "Web Servisleri", kopya: 1 },
    Kitap { id: 3, ad: "Veri Yapıları", kopya: 1 },
];

#[derive(Debug, Clone, Serialize)]
#[serde(crate = "rocket::serde")]
struct Odunc {
    id: u64,
    kitap_id: u32,
    kopya: u32,
    uye_id: u32,
}

#[derive(Serialize)]
#[serde(crate = "rocket::serde")]
struct KitapYanit {
    id: u32,
    ad: &'static str,
    musait: u32,
}

#[derive(Deserialize)]
#[serde(crate = "rocket::serde")]
struct OduncIstek {
    kitap_id: u32,
}

#[derive(Debug, Clone, Copy)]
struct Hata {
    durum: Status,
    kod: &'static str,
}

impl Hata {
    fn yeni(durum: Status, kod: &'static str) -> Self {
        Self { durum, kod }
    }

    fn yanit(self) -> Custom<Json<HataYanit>> {
        Custom(self.durum, Json(HataYanit { kod: self.kod }))
    }
}

#[derive(Serialize)]
#[serde(crate = "rocket::serde")]
struct HataYanit {
    kod: &'static str,
}

type HttpSonucu<T> = Result<T, Custom<Json<HataYanit>>>;

#[derive(Default)]
struct Kutuphane {
    aktif: BTreeMap<u64, Odunc>,
    son_id: u64,
}

impl Kutuphane {
    fn gorunum(&self, kitap: Kitap) -> KitapYanit {
        let oduncte = self.aktif.values().filter(|odunc| odunc.kitap_id == kitap.id).count();
        KitapYanit {
            id: kitap.id,
            ad: kitap.ad,
            musait: kitap.kopya - oduncte as u32,
        }
    }

    fn odunc_ver(&mut self, kitap_id: u32, uye_id: u32) -> Result<Odunc, Hata> {
        let kitap = kitap_bul(kitap_id)?;
        let kitap_oduncleri = self.aktif.values().filter(|odunc| odunc.kitap_id == kitap_id);
        if kitap_oduncleri.clone().any(|odunc| odunc.uye_id == uye_id) {
            return Err(Hata::yeni(Status::Conflict, "zaten_oduncte"));
        }

        let kopya = (1..=kitap.kopya)
            .find(|kopya| !kitap_oduncleri.clone().any(|odunc| odunc.kopya == *kopya))
            .ok_or(Hata::yeni(Status::Conflict, "kopya_yok"))?;
        let id = self.son_id.checked_add(1)
            .ok_or(Hata::yeni(Status::InternalServerError, "kimlik_tukendi"))?;
        let odunc = Odunc { id, kitap_id, kopya, uye_id };
        self.aktif.insert(id, odunc.clone());
        self.son_id = id;
        Ok(odunc)
    }

    fn iade_al(&mut self, odunc_id: u64, uye_id: u32) -> Result<(), Hata> {
        self.odunc_bul(odunc_id, uye_id)?;
        self.aktif.remove(&odunc_id);
        Ok(())
    }

    fn odunc_bul(&self, odunc_id: u64, uye_id: u32) -> Result<&Odunc, Hata> {
        self.aktif.get(&odunc_id)
            .filter(|odunc| odunc.uye_id == uye_id)
            .ok_or(Hata::yeni(Status::NotFound, "odunc_bulunamadi"))
    }
}

fn kitap_bul(id: u32) -> Result<Kitap, Hata> {
    KITAPLAR.iter().copied().find(|kitap| kitap.id == id)
        .ok_or(Hata::yeni(Status::NotFound, "kitap_bulunamadi"))
}

// Eğitim başlığı bir üye numarasını ayrıştırır. Bir kimlik doğrulama sistemi değildir.
struct Uye(u32);

#[rocket::async_trait]
impl<'r> FromRequest<'r> for Uye {
    type Error = Hata;

    async fn from_request(istek: &'r Request<'_>) -> Outcome<Self, Self::Error> {
        let mut degerler = istek.headers().get("X-Uye-Id");
        let sayi = degerler.next().and_then(|deger| deger.parse::<u32>().ok());
        match (sayi, degerler.next()) {
            (Some(id), None) if id > 0 => Outcome::Success(Self(id)),
            _ => {
                let hata = Hata::yeni(Status::BadRequest, "gecersiz_uye");
                Outcome::Error((hata.durum, hata))
            }
        }
    }
}

fn kilitle(depo: &State<Mutex<Kutuphane>>) -> HttpSonucu<std::sync::MutexGuard<'_, Kutuphane>> {
    depo.lock().map_err(|_| Hata::yeni(Status::InternalServerError, "depo_kilitli").yanit())
}

#[get("/kitaplar?<musait>")]
fn kitaplar(depo: &State<Mutex<Kutuphane>>, musait: Option<bool>) -> HttpSonucu<Json<Vec<KitapYanit>>> {
    let depo = kilitle(depo)?;
    let sonuc = KITAPLAR.iter().copied().map(|kitap| depo.gorunum(kitap))
        .filter(|kitap| musait != Some(true) || kitap.musait > 0)
        .collect();
    Ok(Json(sonuc))
}

#[get("/kitaplar/<id>")]
fn kitap(depo: &State<Mutex<Kutuphane>>, id: u32) -> HttpSonucu<Json<KitapYanit>> {
    let kitap = kitap_bul(id).map_err(Hata::yanit)?;
    Ok(Json(kilitle(depo)?.gorunum(kitap)))
}

#[post("/oduncler", format = "json", data = "<istek>")]
fn odunc_ver(
    depo: &State<Mutex<Kutuphane>>,
    uye: Result<Uye, Hata>,
    istek: Json<OduncIstek>,
) -> HttpSonucu<Created<Json<Odunc>>> {
    let Uye(id) = uye.map_err(Hata::yanit)?;
    let odunc = kilitle(depo)?.odunc_ver(istek.kitap_id, id).map_err(Hata::yanit)?;
    Ok(Created::new(format!("/oduncler/{}", odunc.id)).body(Json(odunc)))
}

#[get("/oduncler/<id>")]
fn odunc(depo: &State<Mutex<Kutuphane>>, uye: Result<Uye, Hata>, id: u64) -> HttpSonucu<Json<Odunc>> {
    let Uye(uye_id) = uye.map_err(Hata::yanit)?;
    let odunc = kilitle(depo)?.odunc_bul(id, uye_id).map_err(Hata::yanit)?.clone();
    Ok(Json(odunc))
}

#[delete("/oduncler/<id>")]
fn iade(
    depo: &State<Mutex<Kutuphane>>,
    uye: Result<Uye, Hata>,
    id: u64,
) -> HttpSonucu<Status> {
    let Uye(uye_id) = uye.map_err(Hata::yanit)?;
    kilitle(depo)?.iade_al(id, uye_id).map_err(Hata::yanit)?;
    Ok(Status::NoContent)
}

pub fn uygulama() -> Rocket<Build> {
    rocket::build()
        .manage(Mutex::new(Kutuphane::default()))
        .mount("/", routes![kitaplar, kitap, odunc_ver, odunc, iade])
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::{sync::Barrier, thread};

    #[test]
    fn son_kopyayi_yalniz_bir_uye_alir() {
        let depo = Mutex::new(Kutuphane::default());
        let baslangic = Barrier::new(2);

        thread::scope(|alan| {
            let ilk = alan.spawn(|| {
                baslangic.wait();
                depo.lock().unwrap().odunc_ver(2, 7).is_ok()
            });
            let ikinci = alan.spawn(|| {
                baslangic.wait();
                depo.lock().unwrap().odunc_ver(2, 8).is_ok()
            });
            assert_ne!(ilk.join().unwrap(), ikinci.join().unwrap());
        });

        assert_eq!(depo.into_inner().unwrap().aktif.len(), 1);
    }
}
