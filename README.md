# Let's Go Daily

Telefonda ana ekrana eklenen, hesapsız antrenman ve ölçüm takip uygulaması. Veriler telefonda (localStorage) saklanır.

Hareket listesi ve anlatımları: [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) (kamu malı). Fotoğraflar da oradan gelir ama kaynak, fotoğrafların kamu malı sayılmaması gerektiğini söylüyor; bu yüzden iPhone paketine konmaz; orada `native/toons.mjs` ile sıfırdan çizilen karikatürler kullanılır.

## iPhone uygulaması

`native/` klasörü aynı web dosyalarını Capacitor ile iPhone uygulamasına çevirir. Apple Sağlık, dinlenme bildirimi ve kalıcı kopya `native/ios/App/App/IdmanPlugin.swift` içindedir. Derleme GitHub Actions'ta yapılır (`ios.yml`): pull request'lerde simülatörde açılır, elle çalıştırılınca TestFlight'a yüklenir.
