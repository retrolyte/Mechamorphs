cd /home/claude/run
FMAP=karst timeout 1700 node cx.cjs m_wolf,m_ape,m_how,m_scorp,m_heli,m_rail,m_truck,rollout,line,lineup,flank 6 > k.log 2>&1; mv cx_*.jpg xk/
FMAP=harrow timeout 1700 node cx.cjs lineup,m_wolf,m_ape,m_how,m_scorp,m_heli,m_rail,m_truck,rollout,line,charge 6 > h.log 2>&1; mv cx_*.jpg xh/
echo DONE >> h.log
