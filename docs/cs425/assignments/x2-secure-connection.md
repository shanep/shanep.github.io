---
next: false
prev: false
submission: online_upload
---

# X2 - Final Alternative: Anatomy of a Secure Connection

**Finals week · 160 points · take home · individual · about 10 hours · submit in Canvas**

## Overview

This assignment is an alternative to the final exam. It covers the whole course,
with most of the weight on chapters 5 through 8: routing, the link layer, wireless
and security. Instead of answering questions from memory, you are going to watch
all of it happen on a real HTTPS connection and explain what you see.

You will use a command line AI agent to build a small C program called `tlscheck`
that connects to TLS servers, times the DNS lookup, the TCP handshake and the TLS
handshake, and then decides for itself whether to trust the certificate chain each
server sent. It makes four of the checks your browser makes, and you write them,
not OpenSSL. The downloads use `curl`. Then you run it all from three networks against servers in Boise, Utah, California, New
York, Germany and Japan, trace the autonomous systems your packets cross, read
your laptop's own link, and explain the numbers using the textbook.

If you did [X1](x1-page-load.md), the measuring will feel familiar, but the tool
will not. `pageload` spoke HTTP. `tlscheck` never sends a request at all: it stops
after the handshake and works out who it is talking to. Start it from scratch. You
do not need to have done X1.

The agent writes the code. You do the networking. Almost all of the points are in
the analysis, because that is the part an exam would test.

## How this counts

X2 and the Final Exam are both in the **Final** assignment group (25% of your
final grade), and that group drops the lowest score. So you have three options:

- Take the final exam only
- Do X2 only
- Do both, and the better of the two scores counts

X2 is due **Thursday, December 17 at 11:59pm**, and there is **no grace period**.
It replaces an exam, so the 2 day grace period for homework in the syllabus does
not apply. Work submitted 1 second late is treated the same as work submitted
1 day late.

::: danger This is individual work

X2 replaces an exam, so it is individual. Do not share code, measurements, or any
part of your report with anyone else in the class. You can talk about the
textbook with classmates, but your numbers and your explanations must be your own.
Two reports with the same measurements are both a zero.

:::

::: tip Start early

Finals week is busy and a full measurement run takes 10 to 15 minutes per vantage
point. Get `tlscheck` building on all three before the weekend, so a broken
Codespace on Thursday night is not your problem.

:::

## Learning Outcomes

- 1.1 Explain encapsulation and how a message is transformed as it moves down and up the protocol stack
- 4.2 Trace the operation of link-state and distance-vector routing algorithms
- 4.3 Explain the role of intra-AS and inter-AS routing, and what BGP is for
- 5.1 Explain error detection and correction, and multiple access protocols
- 5.3 Describe how 802.11 wireless differs from wired Ethernet at the link layer
- 6.1 Explain confidentiality, integrity, authentication, and how they are achieved
- 6.2 Describe TLS, and what it does and does not protect
- 6.3 Identify common network attack vectors and the defenses against them
- 7.3 Compile and run code on at least two different systems

## AI First

This assignment is **AI first**, the same as X1. You start every task by asking
your agent, not by opening a blank file. The course AI policy has no restrictions,
and the skill being tested is whether you can drive an agent to a correct result
and then tell whether what it gave you is actually correct.

- **Use a command line agent.** GitHub Copilot CLI (free with GitHub Education,
  see [M1](m1-copilot-cli.md)), Claude Code, OpenAI Codex CLI, Gemini CLI, or
  similar. It has to be a tool that runs in your terminal, edits files, and runs
  commands, not a chat window in a browser.
- **Save every session.** Export each session to Markdown before you close it
  (`/share file ./session-1.md` in Copilot CLI, `/export` in Claude Code). If you
  forget, `copilot --resume` lets you reopen it. You will submit all of them.
- **You can use the agent for the analysis too.** But every answer must be built
  on **your own measurements**, and you are responsible for every claim in your
  report. An answer that does not use your numbers earns no points for that
  question, no matter how well written it is.
- **Do not pay for anything.** Copilot CLI through GitHub Education is all you
  need. If it says you are out of requests, stop and email me.

## Task 1 - Setup

You need the same three **vantage points** as X1:

1. **Your laptop**, on the network you normally use, Wi-Fi or a cable, whichever
   you have. Questions 1, 9 and 10 ask about that link either way, so say in your
   report which one it was. A Mac is fine as it is, and on Windows use WSL.
2. **Onyx**, which is on campus in Boise.
3. **A GitHub Codespace**, which runs in a Microsoft data center somewhere.

Do the agent work on your laptop. Make a directory for the assignment, make it a
**private** GitHub repository, and start your agent inside it:

```bash
mkdir cs425-x2
cd cs425-x2
git init
copilot
```

`tlscheck` links against OpenSSL, so you need its headers everywhere you build it.
Onyx and Codespaces should already have them (`ls /usr/include/openssl/ssl.h`).
On a Mac, `brew install openssl@3` and have your agent point the `Makefile` at
`$(brew --prefix openssl@3)`. On WSL, `sudo apt-get install libssl-dev`. If a
Codespace is missing them, the same `apt-get` line fixes it.

Once `tlscheck` builds, push the repository to GitHub and open a Codespace on it.
Onyx you reach with `ssh onyx`, the key and the one-word shortcut you set up in
[A2](../activities/a2-stop-typing-your-password.md), so your agent can copy your
code over, build it and run your measurements from your laptop, the same way it
did in X1:

```bash
ssh onyx mkdir -p cs425-x2
scp -r tlscheck.c Makefile measure.sh .git onyx:cs425-x2/
ssh onyx 'cd cs425-x2 && make && ./measure.sh onyx'
scp onyx:cs425-x2/measurements-onyx.txt .
```

If `ssh onyx` still asks for a password, go back and finish A2 steps 1 through 3
before you start anything else. An agent cannot type your password.

## Task 2 - Build `tlscheck` with your agent

Give your agent the specification below. You can paste it in, break it into
smaller prompts, or describe it in your own words. Read each command the agent
asks to run before you approve it, the same way you did in M1.

```text
tlscheck [-4 | -6] [-n trials] host[:port] ...
```

- Take one or more targets. The port defaults to 443. A malformed target or a bad
  option prints a useful error.
- `-4` uses only IPv4 and `-6` only IPv6. With neither, use whatever
  `getaddrinfo` returns first.
- `-n` repeats the whole connection that many times for each target (default 1),
  including the DNS lookup.
- For each trial, do the following with the sockets API and OpenSSL (no `curl`,
  no libcurl):
  1. Resolve the host with `getaddrinfo`, and time it.
  2. Open a TCP socket and `connect`, and time only the `connect` call.
  3. Do the TLS handshake with `SSL_connect`, and time only that. Send the host
     name in the handshake (SNI).
  4. Close the connection. `tlscheck` never sends a request, so the handshake is
     the whole conversation.
- For each trial, print the DNS time and the address it resolved to, the connect
  time and the full 4-tuple (local address and port, remote address and port),
  and the handshake time with the TLS version, the cipher suite and the key
  exchange group.
- After the last trial of each target, print the certificate: the names it is
  good for (its Subject Alternative Names), how many days it is valid in total
  and how many are left, and the subject and issuer of every certificate in the
  chain, in the order the server sent them. Then make these four checks and
  print `ok` or `FAIL` with the reason for each. Make all four every time, even
  after one fails.
  1. **dates.** Every certificate the server sent is valid right now.
  2. **name.** The host name matches one of the leaf certificate's DNS names. A
     `*` may only be the whole leftmost label, and it matches exactly one label,
     so `*.badssl.com` matches `expired.badssl.com` but not `badssl.com` and not
     `a.b.badssl.com`. Ignore the Common Name.
  3. **links.** Each certificate was issued by the next one in the chain: its
     issuer is the next one's subject, and its signature checks with the next
     one's public key (`X509_verify`).
  4. **root.** Walking up from the leaf, some certificate in the chain is signed
     by a root in the system's trust store. `X509_STORE_CTX_get1_issuer` finds
     the candidate root in the store.
- Turn OpenSSL's own verification off (`SSL_VERIFY_NONE`), and do not use
  `X509_verify_cert` or `X509_check_host`. Writing the checks is the point. Then
  print OpenSSL's verdict next to yours (`SSL_get_verify_result`, with
  `SSL_set1_host` set), and the overall result.
- After the certificate, print the minimum and median connect time and the
  minimum and median handshake time for that target.
- Keep going to the next target after a failure. Exit with status 0 if every
  target passed all four checks, 2 if any target failed a check, and 1 for a
  usage error or a target that could not be reached (1 wins over 2).
- Time everything with `clock_gettime(CLOCK_MONOTONIC, ...)`.
- A `Makefile` builds it with `-Wall -Wextra`, with **no warnings** on both
  Codespaces and Onyx, and has a `clean` target.

The exact layout of the output is up to you. Here is what mine looks like, run
from my laptop on home Wi-Fi:

```text
$ ./tlscheck -4 www.boisestate.edu
www.boisestate.edu  trial 1
  dns          31.3 ms  www.boisestate.edu -> 23.185.0.4:443 (IPv4)
  connect      16.8 ms  192.168.4.27:61797 -> 23.185.0.4:443
  handshake    25.5 ms  TLSv1.3 TLS_AES_128_GCM_SHA256 X25519MLKEM768
  names     boise-state.implem-fe4.ps-pantheon.com, boisestate.edu, pan-live.boisestate.edu, www.boisestate.edu
  valid     89 days, 45 left
  chain 0   s: /CN=boise-state.implem-fe4.ps-pantheon.com
            i: /C=US/O=Let's Encrypt/CN=YR1
  chain 1   s: /C=US/O=Let's Encrypt/CN=YR1
            i: /C=US/O=ISRG/CN=Root YR
  chain 2   s: /C=US/O=ISRG/CN=Root YR
            i: /C=US/O=Internet Security Research Group/CN=ISRG Root X1
  dates     ok
  name      ok    www.boisestate.edu matches www.boisestate.edu
  links     ok    3 certificates, every signature checks
  root      ok    chain 2 is signed by /C=US/O=Internet Security Research Group/CN=ISRG Root X1
  openssl   ok
  result    PASS
www.boisestate.edu  connect min 16.8 ms, median 16.8 ms; handshake min 25.5 ms, median 25.5 ms
```

And a certificate that does not check out:

```text
$ ./tlscheck -4 expired.badssl.com
expired.badssl.com  trial 1
  dns           8.3 ms  expired.badssl.com -> 104.154.89.105:443 (IPv4)
  connect    1059.3 ms  192.168.4.27:61803 -> 104.154.89.105:443
  handshake   315.2 ms  TLSv1.2 ECDHE-RSA-AES128-GCM-SHA256 secp256r1
  names     *.badssl.com, badssl.com
  valid     3 days, -4257 left
  chain 0   s: /OU=Domain Control Validated/OU=PositiveSSL Wildcard/CN=*.badssl.com
            i: /C=GB/ST=Greater Manchester/L=Salford/O=COMODO CA Limited/CN=COMODO RSA Domain Validation Secure Server CA
  chain 1   s: /C=GB/ST=Greater Manchester/L=Salford/O=COMODO CA Limited/CN=COMODO RSA Domain Validation Secure Server CA
            i: /C=GB/ST=Greater Manchester/L=Salford/O=COMODO CA Limited/CN=COMODO RSA Certification Authority
  chain 2   s: /C=GB/ST=Greater Manchester/L=Salford/O=COMODO CA Limited/CN=COMODO RSA Certification Authority
            i: /C=SE/O=AddTrust AB/OU=AddTrust External TTP Network/CN=AddTrust External CA Root
  dates     FAIL  chain 0 expired 4257 days ago
  name      ok    expired.badssl.com matches *.badssl.com
  links     ok    3 certificates, every signature checks
  root      ok    chain 1 is signed by /C=GB/ST=Greater Manchester/L=Salford/O=COMODO CA Limited/CN=COMODO RSA Certification Authority
  openssl   certificate has expired
  result    FAIL
expired.badssl.com  connect min 1059.3 ms, median 1059.3 ms; handshake min 315.2 ms, median 315.2 ms
$ echo $?
2
```

Test it before you trust it. The `openssl` line is your first check: if your four
checks and OpenSSL disagree, one of you is wrong, and it is usually not OpenSSL.
On Onyx, `openssl s_client` from
[A9](../activities/a9-who-are-you-talking-to.md) shows the same chain, and
`curl -w '%{time_connect} %{time_appconnect}\n'` reports the connect and the
handshake as running totals, so you can check your timings against it. If
something is wrong, tell the agent what happened and let it fix it, and leave
that back and forth in the log.

## Task 3 - Predict

Before you run a single measurement, write your predictions down in `report.md`.
Then **paste them into your agent session** and ask it to comment on them. That
puts your predictions in the session log, timestamped, before any of the
measurements. A prediction written after you have seen the numbers is not a
prediction.

Predict the following. A wrong prediction costs you nothing, a missing one does.

1. For TLS 1.3, how many round trips the handshake takes, so how the handshake
   time should compare with the connect time to Japan.
2. How many different autonomous systems your packets cross from Onyx to Japan.
3. Which of the five `badssl.com` hosts in Task 4 `tlscheck` will fail, and which
   of its four checks each one will fail.
4. Your laptop's link has a rate: the transmit rate on Wi-Fi, or the link speed
   on a cable. Whether the 13 MB download from Utah to
   your laptop will run faster or slower than that rate, and by roughly how much.
5. Whether `www.boisestate.edu` hands the same certificate chain to all three
   vantage points.

## Task 4 - Measure

Have your agent write a script called `measure.sh` that runs everything below and
saves it, to the specification in this task. These are the targets:

| Target | Host | Location |
| ------ | ---- | -------- |
| Boise State | `www.boisestate.edu` | a hosting company, somewhere |
| CDN | `example.com` | served by a content delivery network |
| Utah | `mirrors.xmission.com` | Salt Lake City, UT |
| California | `mirrors.ocf.berkeley.edu` | Berkeley, CA |
| New York | `mirrors.rit.edu` | Rochester, NY |
| Germany | `ftp.fau.de` | Erlangen, Germany |
| Japan | `ftp.jaist.ac.jp` | Nomi, Japan |

And these are the broken ones, from [badssl.com](https://badssl.com/), the site
from A9:

```text
expired.badssl.com
wrong.host.badssl.com
self-signed.badssl.com
untrusted-root.badssl.com
revoked.badssl.com
```

### What `measure.sh` must do

- **Take the vantage point as its only argument.** `./measure.sh laptop`,
  `./measure.sh onyx` or `./measure.sh codespace`. Anything else, or no argument,
  prints a usage message and exits with status 1.
- **Build first.** Run `make` before anything else and stop if the build fails, so
  a run never measures with a stale binary.
- **Keep every target in one list** at the top of the script, so you (and I) can
  see what it measures without reading the whole thing.
- **Write a header** before the first measurement: the vantage point name, the date
  and time in UTC (`date -u`), `hostname`, `uname -a`, the short git commit of the
  code being run (`git rev-parse --short HEAD`), `openssl version`,
  `curl --version`, the IPv4
  addresses and prefixes of the interfaces (`ip -4 addr`), the default route
  (`ip route`), and the neighbor table (`ip neigh`). On the laptop, add the link it is
  using. On Wi-Fi that is the 802.11 standard, band, channel and width, signal,
  noise, and transmit rate. On a cable it is the Ethernet link speed and duplex.
  Each operating system shows those with a different command (on a Mac,
  `system_profiler SPAirPortDataType` has the Wi-Fi ones), so have your agent find
  yours. If a command is not there, have your agent find the one that shows the
  same thing.
- **Run these sections, in this order,** each one starting with a marker line such
  as `=== handshake utah ===` and the time it started:
  1. **Public address.** Fetch `https://checkip.amazonaws.com/` with `curl` and
     print the address it returned.
  2. **Who owns it.** Fetch
     `https://stat.ripe.net/data/network-info/data.json?resource=<address>` for your
     public address and for the address of every target, and
     `https://stat.ripe.net/data/as-overview/data.json?resource=AS<number>` for
     every AS number those return, and print each JSON answer. Use `curl` for these
     too. To get each target's address, run `tlscheck -4` on it once here and take
     the address from its output. RIPEstat is the BGP data you used in A6.
  3. **Handshakes.** Every target in the table, with `tlscheck -4 -n 5`.
  4. **Bad certificates.** Every `badssl.com` host, once, with `tlscheck -4`. Print
     the exit status after each one. `badssl.com` sometimes drops a connection
     partway through the handshake, so if one exits with status 1, try it once
     more.
  5. **Downloads.** `/debian/dists/trixie/main/binary-amd64/Packages.gz` from
     `https://mirrors.xmission.com` (Utah) and `https://ftp.jaist.ac.jp` (Japan),
     twice each, with `curl -4 -o /dev/null`. Use `-w` to print the times curl
     measured (`time_namelookup`, `time_connect`, `time_appconnect`,
     `time_starttransfer` and `time_total`), the 4-tuple, the HTTP status, and the
     bytes and speed of the download. The file is about 13 MB, and from Japan it
     can take 30 seconds or more per trial.
  6. **Route.** `mtr -n -z -T -P 443 -r -c 3` to `mirrors.xmission.com` and to
     `ftp.jaist.ac.jp`, the command from A6. It works on Onyx. Your laptop and the
     Codespace may not have `mtr`, or may need `sudo` to run it. Either way, print
     a note saying so and keep going.
  7. **Neighbors again.** The neighbor table one more time, now that the run has
     talked to the gateway plenty.
- **Keep going when a target fails.** A mirror that is down or slow, or a
  `badssl.com` host that `tlscheck` fails, should not end the run. Print the exit
  status and move on to the next target.
- **Save everything.** Both stdout and stderr go to the screen and to
  `measurements-<vantage>.txt` (use `tee`), replacing the file from any earlier run.
- **Finish with a summary line:** how long the whole run took (bash keeps a count in
  `$SECONDS`) and how many handshake and download targets failed. The `badssl.com`
  hosts do not count, since some of them are supposed to fail.
- **Nothing else.** No `sudo`, no installing packages, and no editing of the
  results. It is a plain `bash` script that starts with `#!/usr/bin/env bash`.

The finished file has a shape like this (the `...` is where the output goes):

```text
=== x2 measure.sh  vantage=onyx ===
date      2026-12-14T18:02:11Z
hostname  onyx
uname     Linux onyx 5.14.0 ... x86_64 GNU/Linux
commit    3f9c2a1
openssl   OpenSSL 3.2.2 4 Jun 2024
...ip -4 addr, ip route, ip neigh...

=== public address  18:02:12 ===
...
=== who owns 132.178.227.11  18:02:13 ===
...
=== handshake boise-state  18:02:20 ===
...
=== bad certificate expired  18:04:02 ===
...
=== download japan  18:05:40 ===
...
=== route ftp.jaist.ac.jp  18:07:02 ===
...
=== neighbors  18:07:30 ===
...
=== done in 319 s, 0 failed ===
```

Run the whole thing at least once per vantage point and submit the raw output. Do
not edit it: the commit and the timestamps in the header are how I match it to
your code and your session log.

## Task 5 - Analyze

Answer each question in `report.md`, under a heading with its number. Show your
work for every calculation, cite the textbook section that backs up each
explanation, and use **your** measurements. A few sentences and a table is the
right size for most questions.

### Looking back - Chapters 1 through 4

1. **Encapsulation.** Take one full-sized segment of the `Packages.gz` download
   from Utah as it arrives at your laptop. Draw the stack of headers around the
   file's bytes, from the link layer frame on the outside down to the TLS record on
   the inside, with the size of each header and trailer. Assume an MSS of 1,460
   bytes and 12 bytes of TCP options. Draw it for the link your laptop used, then
   for the other one (an 802.11 frame if you were on a cable, an Ethernet frame if
   you were on Wi-Fi). What fraction of the bytes on the link is the file itself in
   each case? (sections 1.5, 3.5, 6.3, 7.3 and 8.6)
2. **Counting round trips.** Take curl's times for the `Packages.gz` download from
   Utah and from Japan, from your laptop. They are running totals from the start,
   so subtract to get each step: the DNS lookup, the TCP handshake, the TLS
   handshake, and the wait from the end of the handshake to the first byte. Using
   your minimum connect time from `tlscheck` as the RTT, how many round trips is
   each step? Compare the total with the plain HTTP count from section 2.2 (or
   your X1 question 9). Then compare curl's TLS handshake time to Japan with
   `tlscheck`'s. If they differ by about a round trip, question 11 has the reason.
   (sections 2.2, 3.5 and 8.6)

### Chapter 5 - The network layer, control plane

3. **Who owns your addresses.** For each vantage point, give the interface
   address and prefix from the header, the public address, and the AS number,
   AS name and announced prefix RIPEstat returned for it. Which vantage points
   are behind a NAT? Compare the prefix on the interface with the prefix the AS
   announces to the world. Which routers know about each one, and which kind of
   routing protocol tells them? (sections 4.3, 5.3 and 5.4)
4. **The AS path.** Using the route from Onyx to Utah and to Japan, make a table
   of every hop with its address and AS. Mark every place the path crosses from
   one AS into another, and write the AS path the way BGP would. Which hops are
   inside one AS, where an intra-AS protocol like OSPF picked the path? How many
   ASes did you predict, and how many were there? (sections 5.3 and 5.4)
5. **Link state and distance vector by hand.** Build a graph with six nodes: your
   three vantage points (L, O, C) and Utah, Germany and Japan (U, G, J). Connect
   each vantage point to each mirror, nine links in all, and make each link's
   cost your minimum connect time between the two, rounded to the nearest
   millisecond. Run Dijkstra's algorithm from L and show the table the way section
   5.2.1 does, one row per step. Then do one round of distance vector at J:
   start with only J's own link costs, receive the distance vectors of its three
   neighbors L, O and C, each still holding only its own link costs, and apply
   the Bellman-Ford equation once. Finally, the least-cost path from your laptop to
   Onyx in this graph goes through a mirror. Why does real traffic from your
   laptop to Onyx not go through Salt Lake City, and what decides the path
   instead? (sections 5.2 and 5.4)
6. **Near is not fast.** Compare the handshake times to the CDN and to Utah from
   each vantage point. Did `example.com` resolve to the same address everywhere,
   and which AS announces it? Use section 5.4 to explain how one address can be
   close to all three vantage points at once.

### Chapters 6 and 7 - The link layer and wireless

7. **Which addresses change.** For each vantage point, give the default gateway's
   IP address and its MAC address from the neighbor table. For one segment of the
   Japan download, give the source and destination MAC and IP addresses of the
   frame as it leaves your laptop, and again as it leaves your first router. Which
   addresses changed and which did not? Look up the vendor of each gateway's MAC
   address from its first three bytes. If one has no vendor, look at the second
   lowest bit of its first byte and explain what it means. (sections 6.4.1 and
   6.4.2)
8. **Who checked your bytes.** Every byte of `Packages.gz` was checked for errors
   more than once on its way to you. List every check, from the link layer up to
   TLS, and say what each one covers, whether it is checked at every hop or only
   at the ends, and whether it would catch Trudy changing a byte on purpose. Which
   one is the only one that would, and why? (sections 3.3.2, 4.3.1, 6.2 and 8.3)
9. **Your laptop's link.** From the header of your laptop's file, give the link
   it used and its rate. On Wi-Fi, also give the 802.11 standard, the band, the
   channel and width, the signal and the noise, and compute the SNR in dB. On a
   cable, give the link speed and duplex. How does that rate compare with the
   throughput of the Utah download, and was your prediction right? Then, whichever
   link you had, use section 7.3 to explain what 802.11 spends air time on that
   full-duplex switched Ethernet does not, and why that means a Wi-Fi link never
   delivers its transmit rate to TCP.
10. **Is your link the bottleneck?** Compare the throughput of both downloads at
    all three vantage points. Was your laptop's link the bottleneck for Utah? For
    Japan? Use the slow start reasoning from X1 question 12, or section 3.7, to
    say what is limiting Japan instead. Section 7.3 also says 802.11 changes its
    transmit rate as the signal changes. If a laptop on Wi-Fi had its rate drop in
    the middle of the Japan download, what would that do to the TCP connection? (sections 3.7, 7.3)

### Chapter 8 - Security

11. **The handshake.** Make a table of the handshake time divided by the minimum
    connect time for every target at each vantage point, along with the key
    exchange group each one used. TLS 1.3 takes one round trip. Which targets took
    about one, and which took about two? For a target that took two, find out why
    with `openssl s_client -trace` (look for a `HelloRetryRequest`) and explain it
    from the key exchange groups the client offered and the one the server picked.
    Is it the same at every vantage point? (section 8.6)
12. **The cipher suite.** Take the cipher suite and the key exchange group from
    one of your connections apart. Which part provides confidentiality, which
    provides integrity, and where does authentication come from, given that
    it is not in the name at all? If your group name contains `MLKEM`, say what it
    is there to protect against. (sections 8.2, 8.3 and 8.6)
13. **Who vouches for whom.** Draw the chain `www.boisestate.edu` sent to each
    vantage point, and the chain one of the mirrors sent. Where does each chain
    end, and where did that last certificate come from on each machine? Was your
    prediction about the three vantage points right? How many days is each leaf
    certificate valid in total, and why would a CA issue certificates that short
    on purpose? (section 8.3)
14. **Five ways to fail.** For each `badssl.com` host, give the exit status, which
    of your four checks failed, and which property from section 8.1 each failed
    check protects. Did OpenSSL's verdict agree with yours every time? One of the
    five passed every check. Which one, and what would `tlscheck` have to do to
    catch it? Your four checks are not everything a browser checks. Name one more
    check a browser makes on the chain, and say what an attacker could do if
    nobody made it. Finally, for `untrusted-root.badssl.com` your links check passed,
    so every signature in that chain checks out. Why is a chain that holds
    together perfectly still worth nothing without the root check? (sections 8.1
    and 8.3)
15. **What the network still sees.** Pick the vantage point behind a NAT. List
    everything the person running that network could still learn about your Japan
    download even though it used TLS: the addresses and ports, the name of the
    site, how much you downloaded and when, and anything else your measurements
    show. Use your own numbers. Which of these does TLS 1.3 encrypt, and which does
    it leave in the clear, and why? (section 8.6, and the warning box in the
    chapter 8 notes)

## Task 6 - Catch the agent

Find one place where your agent was wrong, incomplete, or made a suggestion you
did not take. Quote it from the session log, say how you checked it (a man page,
the textbook, a measurement), and give the correct answer.

If the agent never got anything wrong, pick the most important claim it made
about your measurements, verify it independently, and say how. "It was always
right" with nothing behind it earns no points.

## What to submit

Upload these files directly to the Canvas assignment. Do not zip them.

| File | What it shows |
| ---- | ------------- |
| `tlscheck.c` and `Makefile` | The program your agent helped you build |
| `measure.sh` | The script that ran your measurements |
| `measurements-laptop.txt`, `measurements-onyx.txt`, `measurements-codespace.txt` | The raw output, unedited |
| `session-*.md` | Every exported agent session |
| `report.md` | Your predictions, your answers to Task 5, and Task 6 |

## Rubric

| # | Criterion | Points |
| - | --------- | ------ |
| 1 | `tlscheck` meets the specification and builds with no warnings on Codespaces and Onyx | 20 |
| 2 | Session logs show the agent built the tool and the predictions were logged before measuring | 10 |
| 3 | Measurements are complete: three vantage points, every section, raw output | 15 |
| 4 | Looking back: encapsulation and counting round trips | 15 |
| 5 | Chapter 5: who owns your addresses, the AS path, link state and distance vector, anycast | 25 |
| 6 | Chapters 6 and 7: which addresses change, error checks, your laptop's link, the bottleneck | 25 |
| 7 | Chapter 8: the handshake, the cipher suite, the chain, the failures, what TLS leaves visible | 40 |
| 8 | Catch the agent | 10 |

## Instructor Notes

Instructor note, not shown to students.

**Why this exists.** The Final group drops the lowest score, so X2 is an
alternative and insurance at the same time, the same deal as X1 and the midterm.
The drop rule is set in Canvas by hand, so check it is on for the Final group
before X2 is published. As with X1, the agent removes the C as a barrier and the
grade rests on analysis tied to measurements nobody else has.

**The reference solution is the private repository `shanep/CS425-x2-solution`.**
It has `tlscheck.c` (about 400 lines of C), the `Makefile`, `measure.sh`, unedited
runs from my laptop on home Wi-Fi and from a Codespace, and a `report.md` that
answers every question. Its README lists what to expect when grading. The Onyx run
still needs doing with `tlscheck` (Onyx was not reachable from off campus), so some
answers still cite the older `tlsload` runs from campus.

**Why `tlscheck` and not an HTTPS client.** The first draft of X2 had students
build `tlsload`, which was X1's `pageload` with TLS added, so an X1 student could
start most of the way there. `tlscheck` speaks no HTTP and makes the four
certificate checks itself, so none of `pageload` carries over, and the Chapter 8
questions rest on code the student had to understand.

**The root check has a trap, on purpose.** `example.com` sends four certificates,
and the last one is the SSL.com root cross-signed by Comodo's old AAA Certificate
Services, which is not in a modern trust store. A root check that only looks at the
last certificate fails `example.com` while OpenSSL says ok. The spec says to walk up
from the leaf, and the `openssl` line makes the disagreement obvious. A student who
hit it and fixed it has a great Task 6 answer. `expired.badssl.com` is the same
shape: its chain ends at the long-gone AddTrust root, so only the dates check fails.

**curl's first byte is one round trip after the handshake.** curl sets
`TCP_NODELAY`, so its `GET` goes out right away. From my laptop, Utah finished the
handshake at 91 ms and had the first byte at 135 ms (44 ms against a 42 ms RTT),
and Japan went from 804 ms to 1,069 ms (265 ms against 252 ms). So question 2 adds
up to one RTT for TCP, one for TLS (two for Japan, question 11) and one for the
request, plus DNS.

**Reference run.** From my laptop on home Wi-Fi (802.11ax, 5 GHz channel 36 at
80 MHz, -64 dBm signal, -90 dBm noise, 408 Mbit/s transmit rate), behind a NAT
with local address `192.168.4.27`, on December 7, 2026.

| Target | Min connect | Min handshake | Ratio | Group |
| ------ | ----------- | ------------- | ----- | ----- |
| CDN (`example.com`) | 15.0 ms | 22.6 ms | 1.5 | X25519MLKEM768 |
| Utah | 41.9 ms | 46.2 ms | 1.1 | X25519MLKEM768 |
| Germany | 171.9 ms | 175.8 ms | 1.0 | x25519 |
| Japan | 252.0 ms | 505.7 ms | 2.0 | secp256r1 |

Japan is the interesting row for question 11. A recent OpenSSL offers key shares
for X25519MLKEM768 and x25519. The JAIST server only wants P-256, so it answers
with a HelloRetryRequest and the handshake costs a second round trip
(`openssl s_client -trace` shows a `key_share` of length 2 naming `secp256r1`).
Onyx and a Codespace (whose `libssl-dev` is OpenSSL 3.0.13) have no ML-KEM hybrid
and send a key share only for x25519, while still listing P-256 as supported. JAIST
asks them to retry with a P-256 share too, so Japan takes two round trips at every vantage
point: 218.4 ms against a 106.7 ms connect in the Codespace. A student who expects
the answer to differ by vantage point and finds it does not, and says why, has the
last part of the question right. For the CDN the ratio is above 1 because the handshake is
small next to the crypto and server time at 15 ms.

`Packages.gz` with curl (13,335,627 bytes): Utah 0.71 s at 18.9 MB/s (151 Mbit/s),
Japan 16.8 s at 0.79 MB/s (6.3 Mbit/s). curl reports bytes per second, so watch
for students who forget the factor of 8. The Wi-Fi link ran at 408 Mbit/s, so it
was not the bottleneck for either. curl's own Japan handshake took 535 ms, two
round trips too, since the Mac's curl (LibreSSL) also gets a HelloRetryRequest. For question 1, a 1,460 byte MSS with 12 bytes of
options leaves 1,448 bytes of TCP payload, and a little less than that is file,
because each TLS record adds a 5 byte header, a 1 byte content type and a 16 byte
tag (22 bytes per record of up to 16 KB, so about 2 bytes per segment). That sits
inside 32 bytes of TCP, 20 of IP, 8 of LLC/SNAP and a 24 to 30 byte 802.11 header
with a 4 byte FCS, so roughly 94 percent, before counting the 802.11 ACKs, the
preamble and the backoff. On Ethernet the frame is a 14 byte header and a 4 byte
FCS, so about 95 percent, or about 94 percent counting the 8 byte preamble and the
12 byte gap between frames. Any well argued answer in that range is full marks.

RIPEstat from my laptop: JAIST is AS 17932 (`150.65.0.0/16`), XMission AS 6315
(`198.60.22.0/24`), `www.boisestate.edu` is AS 54113 (`23.185.0.0/24`, Fastly, in
front of Pantheon). `example.com` resolved to `172.66.147.243` and `104.20.23.154`,
Cloudflare anycast. Boise State itself is AS 46662 (`132.178.0.0/16`), from A6.

`revoked.badssl.com` passes `tlscheck`, `curl` and `openssl`, because none of them
check revocation by default. That is the answer to the "one of the five passed"
part of question 14. For the "one more check" part, the best answer is the CA
constraint: every certificate that signs another must be marked as a CA
(basicConstraints, and keyCertSign in its key usage). Without it, anyone with an
ordinary certificate for their own site could sign a leaf for any other name, and
all four of `tlscheck`'s checks would pass. Revocation, the key usage of the leaf
and Certificate Transparency are also fine answers. The other four fail exactly one check each: expired the
dates, wrong.host the name, and self-signed and untrusted-root the root. Catching it needs a CRL or OCSP check,
and the short certificate lifetimes in question 13 are the industry's answer to
revocation being checked so rarely.

**Grading.** Spot check that the numbers in `report.md` appear in the measurement
files, that the measurement files look like the tool's output, and that the
predictions show up in a session log before the measurements. Then read the
answers. Rows are full or no marks in the Canvas rubric, so adjust by hand for a
row that is mostly right.

**Things to check before publishing, and things students hit.**

- A fresh Codespace has `libssl-dev` (OpenSSL 3.0.13), and `tlscheck` built there
  with no warnings, checked December 8, 2026. Its `openssl version` reports Conda's
  3.5.8 from `/opt/conda/bin`, not the library `tlscheck` links against, so the
  header line in a Codespace file is misleading. The gateway MAC there is
  `12:34:56:78:9a:bc`, a locally administered address. Onyx has the headers too
  (`/usr/include/openssl/ssl.h`, OpenSSL 3.5.9). The old `tlsload` reference built
  there with no warnings on December 6, 2026. Build `tlscheck` there too before
  publishing.
- `badssl.com` is flaky. In the reference run, two of the five hosts dropped the
  connection partway through the handshake and some connects took 1 to 7 s (lost
  SYNs). That is why `measure.sh` tries a host once more when it exits with
  status 1. A connect of about 1 s is a SYN retransmitted after the initial
  timeout, which is a nice thing for a student to notice.
- `mtr` on Onyx works, checked December 6, 2026. It is the only vantage point
  question 4 depends on. `mtr -z` names almost none of the ASes, so students look
  the hops up in RIPEstat. From Onyx, Japan goes out through IRON (AS 46435),
  Internet2, APAN-JP and WIDE, and Utah through Zayo and Level 3.
- Onyx's OpenSSL never offers the ML-KEM hybrid, so every handshake there is plain
  `x25519`. Japan still takes two round trips, since JAIST wants P-256.
- The mirror URLs and the `Packages.gz` path. Debian rewrites `Packages.gz` at
  every trixie point release, so its size drifts, which is fine because the tool
  reports the bytes.
- RIPEstat rate limits are generous, but a student who loops `measure.sh` all
  night may get a 429. The JSON says so, and running it again later fixes it.
- Not every student has Wi-Fi (a desktop on a cable, a laptop docked to Ethernet),
  so the link questions take either. Everyone draws both frames in question 1 and
  explains 802.11's overhead in question 9, so a wired student still covers 5.3.
  On Linux, `ethtool` needs no `sudo` for the speed, or read
  `/sys/class/net/<if>/speed`. On a Mac, `networksetup -getMedia <service>`.
  Under WSL the link belongs to Windows, so `netsh.exe wlan show interfaces` for
  Wi-Fi or `powershell.exe Get-NetAdapter` for a cable.
- Recent macOS hides the Wi-Fi network name in `system_profiler` without
  location permission. Students do not need the name, only the link numbers.
- A Codespace's gateway MAC is often a locally administered address with no
  vendor, which is the point of the last part of question 7.
- On a Mac the neighbor table is `arp -an` and the default route is
  `netstat -rn -f inet`. The agent finds these quickly.
