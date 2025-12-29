# funmatchedwitchdoctor.com (GitHub Pages)

## Как залить на GitHub Pages
1. Создай репозиторий, например `funmatchedwitchdoctor`.
2. Закинь содержимое этой папки в корень репозитория (где лежит `index.html`).
3. GitHub → Settings → Pages → **Deploy from a branch** → Branch: `main` / Folder: `/ (root)`.
4. Через минуту сайт будет доступен по адресу GitHub Pages.  
   Для домена `funmatchedwitchdoctor.com` подключи Custom domain там же в Pages.

## Как добавить новые картинки
- Клади изображения в `assets/img/`
- Открой `assets/data.json` и добавь объект в `items`.

Пример:
```json
{
  "title": "New Art",
  "src": "assets/img/new-art.png",
  "thumb": "assets/img/new-art_thumb.jpg",
  "categories": ["witch doctor"]
}
```

Категории (фильтры) сейчас:
- обложка
- характеристики
- witch doctor
- death ward
