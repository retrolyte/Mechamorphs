cd /home/claude/run
FMAP=harrow timeout 1700 node cx.cjs lineup,m_how,m_scorp,m_rail,m_truck,rollout,line 6 > h2.log 2>&1; mv cx_*.jpg xh2/
FMAP=karst timeout 1000 node cx.cjs m_scorp,flank,line 6 > k2.log 2>&1; mv cx_*.jpg xk2/
echo DONE >> k2.log
