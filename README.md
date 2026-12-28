# Citymarks

A travel bingo card for any city. Tick off things to see, eat and do, with suggestions that suit the month, the local time and the sunset.

## Features

- 50 cities with ready-made cards, seasonal squares and exact places for food and activities
- Real restaurants, cafés and sights for other cities, loaded live from Wikivoyage, Wikipedia and OpenStreetMap
- Search over 130,000 cities, or find places near you
- 3 × 3, 4 × 4 and 5 × 5 cards, with themes such as food, rainy day and date night
- Photos, notes and ratings, collected in a travel diary
- A world map of the cities you have played
- Save a card as a picture
- Installs on your phone and works offline

## Run it

There is nothing to build. Serve the folder with any web server:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

To publish it, turn on GitHub Pages for the main branch, root folder.

## Privacy

Progress, notes and photos stay in your browser. Location is used only when you tap "Near me", and it is not sent anywhere. For cities without a ready card, the page sends the city's position, not yours, to Wikivoyage, Wikipedia and sometimes OpenStreetMap servers. The page loads its fonts from Google Fonts. "Open in Maps" opens Google Maps.

## Good to know

- Suggestions use typical hours and seasons, not live opening times. Named restaurants and shops can close, so check before you go.
- Playing together and cards written by Claude work only in the Claude version.
- After changing any file, raise the version in `sw.js` so installed copies update.

## Credits

- City data: [GeoNames](https://www.geonames.org/), CC BY 4.0, via [all-the-cities](https://www.npmjs.com/package/all-the-cities) (MIT), shortened and reformatted
- Places in other cities: [Wikivoyage](https://www.wikivoyage.org/) and [Wikipedia](https://en.wikipedia.org/), CC BY-SA 4.0, shortened; © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL, through the Overpass API
- Map: [Natural Earth](https://www.naturalearthdata.com/), public domain, via [world-atlas](https://github.com/topojson/world-atlas) (ISC)
- Time zones: [tz-lookup](https://www.npmjs.com/package/tz-lookup), CC0
