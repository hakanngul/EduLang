use serde::Serialize;
use std::{collections::BTreeMap, str::FromStr};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Hata {
    GecersizTarih,
    GecersizAralik,
    EksikTarih,
    GecersizMisafir,
    OdaYok,
    RezervasyonYok,
    Cakisma,
    GecersizJson,
    Sunucu,
}

#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Serialize)]
#[serde(transparent)]
pub struct Tarih(String);

impl FromStr for Tarih {
    type Err = Hata;

    fn from_str(girdi: &str) -> Result<Self, Self::Err> {
        let b = girdi.as_bytes();
        if b.len() != 10 || b[4] != b'-' || b[7] != b'-'
            || !b[..4].iter().chain(&b[5..7]).chain(&b[8..]).all(u8::is_ascii_digit)
        {
            return Err(Hata::GecersizTarih);
        }
        // Biçim kontrolü tamamlandığı için bu indeksler ASCII sınırlarındadır.
        let yil: u16 = girdi[..4].parse().map_err(|_| Hata::GecersizTarih)?;
        let ay: u8 = girdi[5..7].parse().map_err(|_| Hata::GecersizTarih)?;
        let gun: u8 = girdi[8..].parse().map_err(|_| Hata::GecersizTarih)?;
        let artik = yil % 4 == 0 && (yil % 100 != 0 || yil % 400 == 0);
        let ayin_sonu = match ay {
            2 if artik => 29,
            2 => 28,
            4 | 6 | 9 | 11 => 30,
            1 | 3 | 5 | 7 | 8 | 10 | 12 => 31,
            _ => return Err(Hata::GecersizTarih),
        };
        if yil == 0 || gun == 0 || gun > ayin_sonu {
            return Err(Hata::GecersizTarih);
        }
        Ok(Self(girdi.to_owned()))
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Konaklama {
    pub giris: Tarih,
    pub cikis: Tarih,
}

impl Konaklama {
    pub fn yeni(giris: &str, cikis: &str) -> Result<Self, Hata> {
        let giris = giris.parse()?;
        let cikis = cikis.parse()?;
        if giris >= cikis {
            return Err(Hata::GecersizAralik);
        }
        Ok(Self { giris, cikis })
    }

    fn cakisiyor(&self, diger: &Self) -> bool {
        self.giris < diger.cikis && diger.giris < self.cikis
    }
}

#[derive(Debug, Clone, Serialize)]
pub struct Oda {
    pub id: u32,
    pub ad: &'static str,
}

#[derive(Debug, Clone, Serialize)]
pub struct Rezervasyon {
    pub id: u64,
    pub oda_id: u32,
    pub misafir: String,
    pub konaklama: Konaklama,
    pub iptal_edildi: bool,
}

pub struct Otel {
    odalar: Vec<Oda>,
    rezervasyonlar: BTreeMap<u64, Rezervasyon>,
    sonraki_id: u64,
}

impl Default for Otel {
    fn default() -> Self {
        Self {
            odalar: vec![Oda { id: 101, ad: "Deniz" }, Oda { id: 102, ad: "Bahçe" }],
            rezervasyonlar: BTreeMap::new(),
            sonraki_id: 1,
        }
    }
}

impl Otel {
    pub fn odalar(&self, aralik: Option<&Konaklama>) -> Vec<Oda> {
        self.odalar
            .iter()
            .filter(|oda| aralik.is_none_or(|tarih| !self.dolu(oda.id, tarih)))
            .cloned()
            .collect()
    }

    fn dolu(&self, oda_id: u32, aralik: &Konaklama) -> bool {
        self.rezervasyonlar.values().any(|rezervasyon| {
            rezervasyon.oda_id == oda_id
                && !rezervasyon.iptal_edildi
                && rezervasyon.konaklama.cakisiyor(aralik)
        })
    }

    pub fn olustur(&mut self, oda_id: u32, misafir: &str, konaklama: Konaklama) -> Result<Rezervasyon, Hata> {
        let misafir = misafir.trim();
        if misafir.is_empty() || misafir.chars().count() > 80 {
            return Err(Hata::GecersizMisafir);
        }
        if !self.odalar.iter().any(|oda| oda.id == oda_id) {
            return Err(Hata::OdaYok);
        }
        if self.dolu(oda_id, &konaklama) {
            return Err(Hata::Cakisma);
        }
        let id = self.sonraki_id;
        self.sonraki_id = id.checked_add(1).ok_or(Hata::Sunucu)?;
        let rezervasyon = Rezervasyon {
            id,
            oda_id,
            misafir: misafir.to_owned(),
            konaklama,
            iptal_edildi: false,
        };
        self.rezervasyonlar.insert(id, rezervasyon.clone());
        Ok(rezervasyon)
    }

    pub fn getir(&self, id: u64) -> Result<Rezervasyon, Hata> {
        self.rezervasyonlar.get(&id).cloned().ok_or(Hata::RezervasyonYok)
    }

    pub fn iptal(&mut self, id: u64) -> Result<(), Hata> {
        let kayit = self.rezervasyonlar.get_mut(&id).ok_or(Hata::RezervasyonYok)?;
        kayit.iptal_edildi = true;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::{Barrier, Mutex};

    #[test]
    fn takvim_gercek_gunleri_ayirt_eder() {
        for tarih in ["2028-02-29", "2000-02-29", "0001-01-01", "9999-12-31"] {
            assert!(tarih.parse::<Tarih>().is_ok(), "{tarih}");
        }
        for tarih in ["2027-02-29", "1900-02-29", "2027-04-31", "2027-1-01", "0000-01-01", "2027-13-01", "2027-01-é"] {
            assert_eq!(tarih.parse::<Tarih>(), Err(Hata::GecersizTarih), "{tarih}");
        }
        assert_eq!(Konaklama::yeni("2027-07-05", "2027-07-05"), Err(Hata::GecersizAralik));
    }

    #[test]
    fn iki_eszamanli_istekten_yalnizca_biri_odayi_alir() {
        let otel = Mutex::new(Otel::default());
        let bariyer = Barrier::new(2);
        let aralik = Konaklama::yeni("2027-07-01", "2027-07-05").unwrap();
        let sonuclar = std::thread::scope(|s| {
            let ayir = || {
                bariyer.wait();
                otel.lock().unwrap().olustur(101, "Öğrenci", aralik.clone())
            };
            let ilk = s.spawn(ayir);
            let ikinci = s.spawn(ayir);
            [ilk.join().unwrap(), ikinci.join().unwrap()]
        });
        assert_eq!(sonuclar.iter().filter(|s| s.is_ok()).count(), 1);
        assert_eq!(sonuclar.iter().filter(|s| matches!(s, Err(Hata::Cakisma))).count(), 1);
    }
}
