use std::error::Error;
use todo_api::{uygulama, bellek, postgres};
use tokio_postgres::NoTls;

fn main() -> Result<(), Box<dyn Error>> {
    tokio::runtime::Builder::new_current_thread()
        .enable_all()
        .build()?
        .block_on(async {
            let depo = match std::env::var("DATABASE_URL") {
                Ok(url) => {
                    let (istemci, baglanti) = tokio_postgres::connect(&url, NoTls).await?;
                    tokio::spawn(async move {
                        if let Err(hata) = baglanti.await {
                            eprintln!("PostgreSQL bağlantı hatası: {hata}");
                        }
                    });
                    postgres(istemci).await?
                }
                Err(std::env::VarError::NotPresent) => bellek(),
                Err(hata) => return Err(Box::<dyn Error>::from(hata)),
            };
            let adres = std::env::var("TODO_ADRES").unwrap_or_else(|_| "127.0.0.1:3030".into());
            let dinleyici = tokio::net::TcpListener::bind(adres).await?;
            eprintln!("Todo API dinliyor: {}", dinleyici.local_addr()?);
            axum::serve(dinleyici, uygulama(depo)).await?;
            Ok(())
        })
}
