use normalizer_tr::{AmbiguityPolicy, NormalizeOptions, Normalizer};
use std::sync::OnceLock;

static NORM: OnceLock<Option<Normalizer>> = OnceLock::new();
static mut OUT: Vec<u8> = Vec::new();

#[unsafe(no_mangle)]
pub extern "C" fn alloc(n: usize) -> *mut u8 {
    let mut v = Vec::<u8>::with_capacity(n.max(1));
    let p = v.as_mut_ptr();
    std::mem::forget(v);
    p
}

#[unsafe(no_mangle)]
pub unsafe extern "C" fn dealloc(p: *mut u8, n: usize) {
    unsafe { drop(Vec::from_raw_parts(p, 0, n.max(1))) };
}

/// Normalize UTF-8 text with the "fallback" policy. Returns a pointer to the output; length via out_len().
/// Returns null on error (caller keeps the original text, like ema_lightning's frontend).
#[unsafe(no_mangle)]
pub unsafe extern "C" fn normalize(p: *const u8, n: usize) -> *const u8 {
    let input = unsafe { std::slice::from_raw_parts(p, n) };
    let Ok(text) = std::str::from_utf8(input) else { return std::ptr::null() };
    let Some(norm) = NORM.get_or_init(|| Normalizer::new().ok()) else { return std::ptr::null() };
    let opts = NormalizeOptions { ambiguity_policy: AmbiguityPolicy::Fallback, ..Default::default() };
    match norm.normalize(text, &opts) {
        Ok(r) => unsafe {
            OUT = r.normalized_text().as_bytes().to_vec();
            #[allow(static_mut_refs)]
            OUT.as_ptr()
        },
        Err(_) => std::ptr::null(),
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn out_len() -> usize {
    #[allow(static_mut_refs)]
    unsafe { OUT.len() }
}
