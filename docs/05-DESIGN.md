# 05 – Visual design

Status: **Approved by the product owner on 1 January 2027** (P-16, P-17). Development may start.
Prototypes: https://claude.ai/artifact/MmtRvdMyDT66KVEV5spy7D (private to the owner). All hotels and facts in them are invented examples.

## 1. Current direction: real photos, calm page (1 January 2027)

The owner sent the lastminute.com and resort app references again and asked for that mood, real natural photos, the whole logo without its yellow background, no buildings in empty picture slots, Egyptian dialect, and English terms such as All inclusive left in English. This replaces the yellow hero, the flat drawings and a short trial of 3D scenes.

| Taken from | How it is used |
|---|---|
| lastminute.com | One wide aerial beach photo behind a white headline, white search pill across its lower edge, four pale tiles with small 3D pictures, navy selected choice, fuchsia action, small hotel cards |
| Resort app | Navy pill with a round sky-blue arrow; hotel name and facts on a blue sheet under the photo; four line icons for the main facts |
| Headline sample | "رايحين فين المرة دي؟" in IBM Plex Sans Arabic Bold |

Left out on purpose, because product rules exclude them: prices, countdowns, "book now", "available" labels and review scores.
Direction B stays on the canvas as an old idea.

## 2. Identity

A calm beach morning. Real photos carry the colour, the page around them stays white, and the logo is the brightest thing on the screen.

**Logo use (P-17)**
- The whole artwork, including the flamingo float, with only the yellow background removed. Nothing is redrawn or recoloured.
- 96px high in the header, 140px on the home photo, never under 84px.
- The hat is cut at the right edge of the image supplied. Replace the cut-out if the owner sends an original with the whole hat.
- A small browser-tab icon is still to be decided.

## 3. Design tokens

| Token | Value | Use |
|---|---|---|
| ink | `#231A4A` navy | Text, selected choice, picture buttons |
| action | `#D60880`, hover `#B5066B` | Main action, links, small icons |
| sky sheet | `#D5ECFA` | Hotel name sheet |
| sky accent | `#6EC4F2` | Round arrow on navy buttons |
| sky tint | `#E6F4FD` | Comparison rows that differ, channel block on home |
| soft | `#F4F4FB` | Tiles, filters, footer |
| ground | `#FFFFFF` | Every section |
| muted / line / input border | `#67647F` / `#E3E3EF` / `#82809A` | Dates / dividers / field edges |
| success / warning / error | `#16845B` / `#A65B00` / `#C62845` | Always with an icon and a word |

Other colours appear only in the logo and in photos. This supersedes the section use of turquoise in P-08.

**Type:** IBM Plex Sans Arabic only. Headline 60px (36px phone), section heading 28px (24px phone), body 15 to 18px, nothing under 14px.
**Icons:** Lucide, 2px line, in fuchsia next to a word. Save, menu and the round desktop search button carry a hidden label.
**Shape:** pills for buttons and choices; corners 14px fields, 20px cards and tiles, 28px large blocks. Nothing but the logo is tilted. Shadow only under the home search. Touch targets at least 44px.

## 4. Voice

Egyptian dialect everywhere, including facts, sources, errors and the admin. Speak to the group: رايحين، قارنوا، شوفوا. The admin speaks to one person.

| Instead of | Write |
|---|---|
| شاطئ رملي خاص | شط رملة بتاع الفندق |
| مسبح / غرف | بيسين / أوض |
| آخر مراجعة | راجعناه |
| نعم / لا | فيه / مفيش |
| غير معروف | لسه مش عارفين |
| غير موثّق | لسه بنتأكد |
| لا ينطبق | مش بينطبق هنا |

**Kept in English letters:** All inclusive, Half board, Aqua park, Kids club, Family rooms, Heated pool, Airport transfer, Wi-Fi, Snorkeling, Diving. Everyday words stay Arabic (الشط، بيسين، أوض، فطار بس). In code, wrap each term so it reads correctly inside right-to-left text and is announced in English.

Official hotel names, place names and dates stay in their official form. Legal pages (privacy, terms) need the adviser's view before they use dialect.

## 5. Hotels with and without photos

- **With a photo:** picture on top, then area, stars, name, beach and meals.
- **Without one:** the float cut out of the logo on a plain sky colour, with a camera label "الصور جاية قريب". No buildings, and nothing that could pass for the hotel. This replaces the earlier rule of showing facts in the picture's place.
- On the live site a hotel shows only its own photo or the float. Never a stock photo.

**Photos in the prototype** are free Unsplash photos. They do not show Hurghada, Sharm El Sheikh or the hotels named. Replace the home and city photos with the owner's own before launch, or keep only photos that are true to the place.

## 6. Responsive rules

| Part | Phone, under 760px | Tablet, 760 to 1000px | Desktop, over 1000px |
|---|---|---|---|
| Home search | Stacked card, full button | One pill | One pill |
| Hotel cards | Swipe row on home, 1 column in results | 2 columns | 4 on home, 3 beside filters |
| Filters | Open from a button | Side column from 860px | Side column |
| Hotel page | Picture, rounded sheet, booking button near the top | One column to 900px | Booking box follows the scroll |
| Comparison | Scrolls sideways, labels stay | Full table | Full table |
| Margins | 16px | 24px | 24px, content to 1184px |

## 7. Motion and interaction

| Moment | Behaviour |
|---|---|
| Button press | Shrinks to 97%, 150ms |
| Card hover | Picture grows 3%, 300ms |
| Filter panel | Slides 10px and fades, 220ms in, 180ms out |
| Hero heading | Settles once, 700ms |
| Filter change | Results update at once; count announced; address updates |
| Unknown facts | The list says how many hotels were left out |
| No results | Names the last choice and offers to remove it |
| Fourth hotel in comparison | Keeps three and asks to remove one |
| Video | Loads from YouTube only after a press |
| Reduced motion | No movement; every state still appears |

## 8. Screens

Drawn for desktop and phone: home, hotel results, hotel page, comparison. Also a phone hotel page without photos, and a desktop admin screen for adding a hotel.
**Not drawn yet:** destination, activity, video list, "how we check", report form, saved hotels, sign-in, the other admin pages, the opened phone menu, and tablet frames.
**Prototype shortcuts:** the home search opens the results without carrying the choices; the comparison table is fixed; the header's save and menu buttons do nothing; the hero movement appears only on the motion board.
