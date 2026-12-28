cd /home/claude/work; rm -f /tmp/c_*; OUT=/tmp/c_ timeout 300 node $1 | grep -vE "^s[0-9]" | cut -c1-500; python3 -c "
import cv2,numpy as np
cv2.imwrite('chk.jpg',np.vstack([np.hstack([cv2.imread(f'/tmp/c_s{x}.jpg') for x in (0,1,2)]),np.hstack([cv2.imread(f'/tmp/c_s{x}.jpg') for x in (3,4,5)])]))"
