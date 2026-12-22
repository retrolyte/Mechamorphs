cd /home/claude/run
FMAP=harrow timeout 2000 node cv45.cjs ./lib2.cjs 120 > hcv3.log 2>&1
FMAP=karst timeout 1500 node cv45.cjs ./lib2.cjs 80 > kcv3.log 2>&1
echo DONE >> kcv3.log
