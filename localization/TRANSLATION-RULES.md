# Translation rules (all 7 languages)

1. Every key has context: where it shows, who says or reads it, what it refers to, part of speech, tone, maximum length. Add it as the "comment" in Localizable.xcstrings and in a `_context` map next to strings-en.json.
2. Translate by scene, not by key: give the translator the whole menu, card set or cutscene at once.
3. Pin down every word with two meanings before translating. Common traps here: free (rescue vs no cost vs unoccupied), clear (finish a level vs empty), save (game save vs rescue), play (play a level vs play music), back (return vs behind), pause (freeze for now vs stop), case (Wonder Case box vs situation), reel (film reel vs fishing reel), charge (gun charge vs price), set (outfit set vs settings).
4. Glossary, never translated differently: the Hush = シジマ; Count Cobweb = クモノス伯爵; night-light = 常夜灯; Gold Reel = 金のフィルム; Freed! = 解放！; Now showing = ただいま上映中. Same for the other languages in strings-<lang>.json.
5. Keep the tone: warm, a little old-fashioned, cinema programme voice; Japanese in friendly plain style for hints (〜よ), polite for store and purchase text.
6. Back-translate each new batch into English in a separate pass and compare meaning, not words.
7. Check length: German runs about 30% longer than English; Japanese uses full-width characters. Screenshot every menu in every language and fix overflow.
8. Japanese typography: Kaisei Decol for titles and cards, Zen Maru Gothic for body and subtitles; kinsoku line breaks; full-width punctuation. Korean: Hahmlet titles, Gowun Dodum body.
9. Sound-effect lettering in art is redrawn per language where it is part of the picture.
10. A native Japanese speaker reads the full Japanese build once before launch.
