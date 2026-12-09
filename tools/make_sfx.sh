#!/usr/bin/env bash
# Generates a small royalty-free sound-effect library with ffmpeg (no downloads).
# Drop your own .mp3 files into remotion/public/sfx/ too — the file name
# (without .mp3) is the "name" you use in plan.json.
set -euo pipefail
OUT="$(cd "$(dirname "$0")/.." && pwd)/remotion/public/sfx"
mkdir -p "$OUT"
gen() { ffmpeg -v error -y -f lavfi -i "$2" -af "${3:-anull}" -ar 44100 -ac 2 -b:a 160k "$OUT/$1.mp3"; }

gen whoosh    "anoisesrc=d=0.7:c=pink:a=0.8" "highpass=f=600,lowpass=f=5000,afade=t=in:d=0.3,afade=t=out:st=0.3:d=0.4"
gen swoosh    "anoisesrc=d=0.4:c=white:a=0.5" "bandpass=f=2500:w=1800,afade=t=in:d=0.1,afade=t=out:st=0.1:d=0.3"
gen pop       "aevalsrc=0.8*sin(2*PI*(500+3000*t)*t)*exp(-35*t):d=0.18"
gen click     "aevalsrc=0.7*sin(2*PI*2400*t)*exp(-180*t):d=0.05"
gen tick      "aevalsrc=0.6*sin(2*PI*1800*t)*exp(-250*t):d=0.04"
gen ding      "aevalsrc=0.5*sin(2*PI*1320*t)*exp(-4*t)+0.25*sin(2*PI*2640*t)*exp(-6*t):d=1.4"
gen boom      "aevalsrc=0.9*sin(2*PI*(70-35*t)*t)*exp(-3.5*t):d=1.6" "lowpass=f=300"
gen thud      "aevalsrc=0.9*sin(2*PI*(90-60*t)*t)*exp(-14*t):d=0.4" "lowpass=f=400"
gen riser     "aevalsrc=0.35*sin(2*PI*(150*t+220*t*t))*(t/2.2):d=2.2" "afade=t=out:st=2.0:d=0.2"
gen heartbeat "aevalsrc=0.9*sin(2*PI*55*t)*exp(-22*t)+0.8*gt(t\,0.28)*sin(2*PI*55*(t-0.28))*exp(-22*(t-0.28)):d=1.0" "lowpass=f=200"
gen sting     "aevalsrc=0.3*(sin(2*PI*440*t)+sin(2*PI*466*t)+sin(2*PI*622*t))*exp(-1.6*t):d=2.5"
gen glitch    "anoisesrc=d=0.35:c=white:a=0.6" "tremolo=f=28:d=1,highpass=f=1200"
gen chime     "aevalsrc=0.3*sin(2*PI*880*t)*exp(-3*t)+0.3*gt(t\,0.15)*sin(2*PI*1175*(t-0.15))*exp(-3*(t-0.15))+0.3*gt(t\,0.3)*sin(2*PI*1568*(t-0.3))*exp(-3*(t-0.3)):d=1.6"
gen cash      "aevalsrc=0.4*sin(2*PI*2093*t)*exp(-8*t)+0.4*gt(t\,0.08)*sin(2*PI*2637*(t-0.08))*exp(-6*(t-0.08)):d=0.9"
gen error     "aevalsrc=0.4*sin(2*PI*180*t)*(lt(t\,0.18)+gt(t\,0.24)):d=0.45" "afade=t=out:st=0.35:d=0.1"
gen door      "anoisesrc=d=0.9:c=brown:a=0.7" "lowpass=f=900,afade=t=in:d=0.05,afade=t=out:st=0.4:d=0.5"
gen alarm     "aevalsrc=0.45*sin(2*PI*2000*t)*lt(mod(t\,0.25)\,0.12)*lt(mod(t\,1.0)\,0.62):d=2.0"
gen knock     "aevalsrc=0.9*(sin(2*PI*150*t)*exp(-40*t)+gt(t\,0.28)*sin(2*PI*150*(t-0.28))*exp(-40*(t-0.28))+gt(t\,0.56)*sin(2*PI*150*(t-0.56))*exp(-40*(t-0.56))):d=0.9" "lowpass=f=700"
gen chirp     "aevalsrc=0.35*sin(2*PI*(2600+1800*sin(2*PI*14*t))*t)*lt(mod(t\,0.22)\,0.09):d=0.7"
gen honk      "aevalsrc=0.25*(sgn(sin(2*PI*392*t))+sgn(sin(2*PI*494*t)))*0.5:d=0.45" "lowpass=f=2500,afade=t=out:st=0.35:d=0.1"
gen robot     "aevalsrc=0.35*sin(2*PI*(660*lt(t\,0.12)+880*gt(t\,0.12)*lt(t\,0.24)+520*gt(t\,0.24))*t):d=0.4" "afade=t=out:st=0.3:d=0.1"
gen creak     "aevalsrc=0.3*sin(2*PI*(180+60*sin(2*PI*3*t))*t)*(0.5+0.5*sin(2*PI*31*t)):d=1.0" "bandpass=f=600:w=500,afade=t=in:d=0.1,afade=t=out:st=0.7:d=0.3"
gen snore     "anoisesrc=d=1.6:c=brown:a=0.6" "lowpass=f=500,volume='0.2+0.8*abs(sin(PI*t/1.6))':eval=frame,afade=t=out:st=1.3:d=0.3"
gen rewind    "aevalsrc=0.3*sin(2*PI*(1200-900*t)*t)*(0.6+0.4*sin(2*PI*40*t)):d=0.8"
gen crinkle   "anoisesrc=d=0.8:c=white:a=0.7" "highpass=f=2500,volume='0.25+0.75*gt(sin(2*PI*23*t)\\,0.3)':eval=frame,afade=t=out:st=0.6:d=0.2"
gen crunch    "anoisesrc=d=0.4:c=white:a=0.9" "highpass=f=700,lowpass=f=5000,tremolo=f=40:d=0.9,afade=t=out:st=0.05:d=0.35"
gen rip       "anoisesrc=d=0.5:c=pink:a=1" "highpass=f=1200,tremolo=f=90:d=0.5,afade=t=in:d=0.35,afade=t=out:st=0.42:d=0.08,volume=2.5"
gen bark      "aevalsrc=0.8*sin(2*PI*(420-260*t)*t)*exp(-9*t)+0.8*gt(t\\,0.3)*sin(2*PI*(420-260*(t-0.3))*(t-0.3))*exp(-9*(t-0.3)):d=0.65" "lowpass=f=1800"
gen caralarm  "aevalsrc=0.3*sin(2*PI*(900+500*sin(2*PI*2.5*t))*t):d=2.4" "afade=t=out:st=2.1:d=0.3"
# quiet ambient pad for background music (loops)
gen ambient   "aevalsrc=0.12*sin(2*PI*110*t)*(0.6+0.4*sin(2*PI*0.07*t))+0.09*sin(2*PI*164.8*t)*(0.6+0.4*sin(2*PI*0.05*t))+0.07*sin(2*PI*220.5*t)*(0.5+0.5*sin(2*PI*0.031*t)):d=60" "lowpass=f=1200,afade=t=in:d=3,afade=t=out:st=57:d=3"

ls "$OUT" | sed 's/\.mp3$//' | tr '\n' ' '; echo
