import type { NextConfig } from 'next'
const config: NextConfig = {
  poweredByHeader: false,
  // Yerel ağdaki diğer cihazların dev sunucusuna (HMR dahil) erişebilmesi için.
  allowedDevOrigins: ['192.168.*.*', '10.*.*.*', '*.local'],
  output: process.env.ACADEMY_STANDALONE === '1' ? 'standalone' : undefined,
  async headers() {
    return [
      // /tts-demo: cross-origin isolation, WASM (CPU) yedeğinin çok iş parçacıklı çalışabilmesi için.
      // Yalnızca bu sayfaya uygulanır; gömülü önizleme/iframe senaryolarını etkilemez.
      {source:'/tts-demo',headers:[
        {key:'Cross-Origin-Opener-Policy',value:'same-origin'},
        {key:'Cross-Origin-Embedder-Policy',value:'require-corp'},
      ]},
      // COEP'li sayfanın worker scriptleri ve statik kaynakları da COEP/CORP taşımalı; yoksa tarayıcı worker'ı bloklar.
      {source:'/_next/static/:path*',headers:[
        {key:'Cross-Origin-Resource-Policy',value:'same-origin'},
        {key:'Cross-Origin-Embedder-Policy',value:'require-corp'},
      ]},
      {source:'/vendor/:path*',headers:[
        {key:'Cross-Origin-Resource-Policy',value:'same-origin'},
        {key:'Cross-Origin-Embedder-Policy',value:'require-corp'},
      ]},
      {source:'/:path*',headers:[
        {key:'X-Content-Type-Options',value:'nosniff'},
        {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
        ...(process.env.ACADEMY_EMBEDDED_PREVIEW === '1' ? [] : [{key:'X-Frame-Options',value:'DENY'}]),
      ]},
    ]
  },
}
export default config
