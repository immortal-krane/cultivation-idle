#!/usr/bin/env bash
# the trial between two runs of the round: HOLD keeps the round waiting, MEASURE lets this one past it
cd /c/Users/keife/Project/cultivation-idle/unity; touch out/overhaul/c1/HOLD; trap 'rm -f out/overhaul/c1/HOLD' EXIT; export MEASURE=1
bash out/overhaul/f1/trial.sh
