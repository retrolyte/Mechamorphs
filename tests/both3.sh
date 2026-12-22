cd /home/claude/run
FMAP=karst timeout 900 node cx.cjs m_truck,flank 6 > k3.log 2>&1; mv cx_*.jpg xk4/
FMAP=harrow timeout 900 node cx.cjs m_scorp,m_truck 6 > h3.log 2>&1; mv cx_*.jpg xh4/
echo DONE >> h3.log
