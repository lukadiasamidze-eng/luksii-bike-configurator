# Luksii: ველოსიპედების კონფიგურატორი

Luksii არის ინტერაქტიული ვებსაიტი, სადაც მომხმარებელი ირჩევს ველოსიპედის მოდელს, აწყობს მას თავისი გემოვნებით, ხედავს ვიზუალურ შედეგსა და ფასს და აფორმებს შეკვეთას.

## გამოყენებული ტექნოლოგიები და მოთხოვნები

- **HTML5 & CSS3:** სემანტიკური სტრუქტურა, `<dialog>`, Grid/Flexbox, ღია და მუქი თემა.
- **ES6+ და მოდულარიზაცია:** კოდი დაყოფილია ES მოდულებად (`js/` საქაღალდეში), გამოყენებულია `let`/`const`, arrow functions, destructuring, template literals.
- **OOP:** `BikeModel`, `ElectricBikeModel` (მემკვიდრეობა `extends`) და `BikeConfig` კლასები.
- **მასივის მეთოდები:** `filter()`, `map()`, `find()`, `reduce()`.
- **Scope & Closure:** `createStorage()` ფუნქცია `storage.js`-ში.
- **Asynchronous JS & JSON:** მონაცემები ინახება `data/bikes.json`-ში და იტვირთება `async/await`-ითა და `fetch`-ით.
- **Error Handling:** `try/catch` ბლოკები API-სა და `localStorage`-ის მუშაობისას.
- **jQuery & Plugin:** DOM-ის მართვა, ივენთები, `fadeIn`/`fadeOut` ანიმაციები და **Select2** პლაგინი შედარების სელექტებისთვის.
- **Form Validation & localStorage:** შეკვეთის ფორმის ვალიდაცია და მონაცემების შენახვა ბრაუზერში.

## პროექტის სტრუქტურა

```
index.html         გვერდის სტრუქტურა
style.css          გაფორმება
data/bikes.json    მოდელებისა და კომპონენტების JSON მონაცემები
js/models.js       OOP კლასები
js/storage.js      localStorage და Closure
js/api.js          JSON-ის ასინქრონული წამოღება
js/bikeSvg.js      SVG ველოსიპედის გენერატორი
js/ui.js           DOM რენდერინგი, jQuery ანიმაციები, ვალიდაცია
js/main.js         მთავარი გამშვები ფაილი და მოვლენები
```

## გაშვება

რადგან პროექტი იყენებს ES6 მოდულებსა და `fetch()`-ს JSON ფაილის წასაკითხად, გახსენით `index.html` ლოკალური სერვერით (მაგალითად, VS Code-ის **Live Server** გაფართოებით).
