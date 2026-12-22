---
name: add-project
description: Add or update a property project on the Swoon Properties website from the details list the owner sends (name, property type, location, price range, layouts, advantages, YouTube, VR, completion, pictures). Use whenever the owner sends a project details list or project pictures, or asks to change an existing project.
---

# Add or update a project

All projects live in `js/projects-data.js` (the `PROJECT_LISTINGS` array). The New
Project page (`listings-project.html`) and each project page
(`project.html?id=<id>`) are built from it automatically, so normally that is the
only file to edit (plus pictures in `assets/projects/`).

## 1. The owner's template

The owner sends a list like this (wording and spelling vary; fields may be missing):

```
Name:
Property Type:
Location:
Landed or Condo:
Tag: New Project / Early Bird
Price range:
Tenure: Freehold / Leasehold
Build-up:
Land area:
Layouts:
  Type A: ...
  Type B: ...
Advantages:
  - ...
YouTube link:
VR link:
Map location:
Expected completion:
(pictures attached)
```

## 2. Map each field

| Owner's field | Data field | How to write it |
|---|---|---|
| Name | `name` | Project name only. Drop extras in brackets such as "(Merdeka 118 precinct)" — that belongs in `location`. |
| (none) | `id` | Short, lowercase, hyphens, unique, e.g. `maba-suitez`. Never change an existing id (it is the page link). |
| Property Type | `propertyType` | Fix spelling/grammar, e.g. "Office Suite & Residences". |
| Location | `location` | "Area, City/State", e.g. "Merdeka 118 Precinct, Kuala Lumpur". Area level only, never a street address. |
| Landed or Condo | `type` | Exactly `"landed"` or `"condo"` (drives the filter buttons). |
| Tag | `tag` | `"New Project"` or `"Early Bird"`. |
| Price range | `priceRange` | Full figures with commas: "RM 699,000 – RM 1,546,200". Convert "699k" → "699,000", "1.9mil" → "1,900,000". Use an en dash with spaces. |
| Tenure | `tenure` | "Freehold" / "Leasehold" (add lease years if given). |
| Build-up | `buildUp` | Several sizes → "323 / 484 / 657 sqft"; a range → "980 – 1,200 sqft". |
| Land area | `landArea` | `""` for condos or "N/A". |
| Layouts | `layouts` | One string per layout, tidy casing: "Type B: 1+1 bed, 1 bath", "Type C: 1 room, 2 baths (dual key)". |
| Advantages | `advantages` | One string per point. Fix spelling ("across", "precinct"). Put the strongest point first. Say "KL City Centre", not "KLCC". |
| Video file (MP4 sent by owner) | `videoFile`, `videoPoster` | Compress with `ffmpeg -i in.mp4 -vf scale=720:-2 -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 96k assets/projects/<id>-video.mp4` (aim for ~5 MB), and grab a poster frame: `ffmpeg -ss 3 -i <video> -frames:v 1 -q:v 4 assets/projects/<id>-video-poster.jpg`. It replaces the "coming soon" slide. |
| YouTube link | `youtube` | Any normal YouTube link, or `""`. |
| VR link | `vrTour` | Full https link, or `""`. |
| Map location | `mapLocation` | Place name or address for Google Maps, or `""`. |
| Expected completion | `completion` | As given, e.g. "2031" or "Q4 2028". |
| Pictures | `photos` | See section 3. |
| (none) | `featured` | `true`. |

### Display rules already built into the site (do not re-implement)
- **VR or map, never both:** if `vrTour` is set, the page shows the 360° tour; the
  Google Map only appears when there is no VR link.
- The VR tour is embedded on the page with a "View full screen" button; there is
  no link that sends visitors to the developer's website.
- The slider shows the video first (uploaded MP4, then YouTube) and starts it
  muted on page load; photos follow. With no video, a "coming soon" slide is last.
- No YouTube link → the slider ends with a "YouTube video coming soon" slide.
- Project cards on the New Project page show only Price range and Expected
  completion (each hidden if empty).
- Empty fields are hidden automatically.
- Key details shows: Price range, Tenure, Build-up, Expected completion, Land area,
  Bedrooms & bathrooms.

## 3. Pictures

1. Save them as `assets/projects/<id>-<n>-<what>.jpg`, e.g. `maba-1-exterior.jpg`.
2. Resize to max 1600px on the long side, JPEG quality ~80 (aim for under ~350 KB):
   ```python
   from PIL import Image
   im = Image.open(src).convert("RGB"); im.thumbnail((1600, 1600))
   im.save(out, "JPEG", quality=80, optimize=True, progressive=True)
   ```
3. Order: the building exterior first (it becomes the card picture), then
   facilities and interiors. List them in `photos` in that order.

## 4. Updating an existing project

If the owner re-sends a list for a project that already exists, **only apply what is
new or clearly changed**. Earlier corrections the owner made in conversation win
over stale values in a re-sent list (for example, MABA Suitez's price range is
"RM 699,000 – RM 1,546,200" and its advantage says "Pavilion Kuala Lumpur", even
though an old list said "RM 1.9mil" and "Pavilion Bukit Jalil"). If a re-sent value
conflicts with an earlier correction, keep the correction and mention it.

## 5. Chinese translations

The site has English / 简体中文 / 繁體中文 (switch in the header). Visible text is
translated from `i18n/zh-hans.json` (English text → Simplified Chinese). For each
new project, add Simplified Chinese for its property type, location, layouts,
highlights, build-up/price wording that is not just numbers (e.g. "From RM …" →
"RM … 起"), and any other new English text. Keep project names in English. Then
run `pip install opencc-python-reimplemented && python3 tools/build_i18n.py` to
regenerate `js/i18n-zh.js` (Traditional Chinese is generated automatically) and
bump `js/i18n-zh.js?v=` in every HTML file.

## 6. Check before you ask to publish

- Remember things the owner must not claim: no "property specialist", "agent",
  "negotiator" or REN wording (REN licence pending); no promises such as "I'll keep
  you updated"; exact unit prices, floor plans and booking details stay off the site
  (sent on WhatsApp instead).
- Bump the `?v=` number on `js/projects-data.js` (and `js/main.js` / `css/styles.css`
  if changed) in every HTML file that loads them, so browsers fetch the new version.
- Open `listings-project.html` and `project.html?id=<id>` in Playwright at desktop
  and phone width; check the card, slider, Key details and that the page does not
  scroll sideways.
- Work on a new branch, push it, show the owner screenshots, and only merge into
  `main` (which publishes the site) after they say "make it live".
