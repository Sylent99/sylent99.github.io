# Map and sky credits

## cloud_wdas.png — the hero clouds

The big sculpted clouds in the sky are made from the **Walt Disney Animation Studios Cloud Data Set**
(https://disneyanimation.com/resources/clouds), Copyright 2017 Disney Enterprises, Inc.,
licensed under the Creative Commons Attribution-ShareAlike 3.0 Unported License
(http://creativecommons.org/licenses/by-sa/3.0/).

Changes made for Manca: the quarter-resolution VDB (`wdas_cloud_quarter.vdb`) was averaged down 4x in each direction to
125 x 85 x 154 voxels, two blurred copies were added (green and blue channels), and the slices were packed into one PNG.
Because it is a derivative of the data set, `cloud_wdas.png` is shared under the same CC BY-SA 3.0 license.
(The rest of the game's code keeps its own license.)

Disney's note: the cloud model used for reference is a photograph by Kevin Udy on the Colorado Clouds Blog
(https://coclouds.com/436/cumulus/2012-07-26/), also CC BY-SA 3.0.

## sky_puresky.jpg — the daytime sky

"Sunflowers (Pure Sky)" HDRI from Poly Haven (https://polyhaven.com), CC0 (public domain). Converted from the 4K EXR
Beatrice downloaded: tonemapped (ACES, exposure 0.85, saturation +15%), then graded to match Beatrice's edited church photo (deep navy sky: blue hues pushed to 228° and high saturation at about 62% brightness; a contrast curve with a lifted black point for the clouds), dithered, and saved as an 8-bit 4096x2048 JPG.

## Live wind

The wind (direction and strength) comes live from the Open-Meteo weather API (https://open-meteo.com), for Portree, Isle of Skye.
Weather data by Open-Meteo.com, licensed CC BY 4.0.

## Skies through the day (map/skies/)
Poly Haven "pure sky" HDRIs, CC0 (public domain), graded to the game's navy look:
Qwantani set (dawn, sunrise, morning, mid-morning, noon, afternoon, late afternoon, sunset, dusk 1 and 2, moonrise, night, moon noon)
and Kloppenheim 01, 02, 03, 05, 06, 07. https://polyhaven.com
Also (graded to crimson/auburn sunsets in this game): Belfast Sunset, Drackenstein Quarry, Evening Road 01, Hilly Terrain 01, Industrial Sunset and 02,
Quarry 04, Rocky Ridge, Scythian Tombs, Table Mountain 1 and 2, Wasteland Clouds, Citrus Orchard; partly cloudy days: Kloofendal 48d and 38d
Partly Cloudy, Farm Field, Aristea Wreck. All "pure sky" HDRIs from Poly Haven, CC0.
