use std::{env, io, sync::Mutex};

use actix_hotel::{Otel, rotalar};
use actix_web::{App, HttpServer, web};

#[actix_web::main]
async fn main() -> io::Result<()> {
    let adres = env::var("OTEL_ADRES").unwrap_or_else(|_| "127.0.0.1:8091".to_owned());
    let otel = web::Data::new(Mutex::new(Otel::default()));
    let sunucu = HttpServer::new(move || App::new().app_data(otel.clone()).configure(rotalar))
        .bind(&adres)?;
    eprintln!("Otel API: http://{adres}");
    sunucu.run().await
}
