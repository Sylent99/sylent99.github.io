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
Beatrice downloaded: tonemapped (ACES, exposure 0.8, saturation +15%), blue sky deepened (blue hues up to +75% saturation and -12% brightness, white clouds untouched), saved as an 8-bit 4096x2048 JPG.
