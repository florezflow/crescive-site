# DNS for crescive.fit

The domain is registered at Hostinger (its nameservers are `*.dns-parking.com`). GitHub Pages serves this repo at `crescive.fit` (see `CNAME`).

## 1. Point the domain at GitHub Pages

In Hostinger → Domains → crescive.fit → DNS / Nameservers:

1. Delete the parking records (the `A` record for `@` pointing to Hostinger, today `2.57.91.91`, and the `CNAME` for `www`).
2. Add:

| Type | Name | Value | TTL |
|---|---|---|---|
| A | @ | 185.199.108.153 | default |
| A | @ | 185.199.109.153 | default |
| A | @ | 185.199.110.153 | default |
| A | @ | 185.199.111.153 | default |
| AAAA | @ | 2606:50c0:8000::153 | default |
| AAAA | @ | 2606:50c0:8001::153 | default |
| AAAA | @ | 2606:50c0:8002::153 | default |
| AAAA | @ | 2606:50c0:8003::153 | default |
| CNAME | www | florezflow.github.io | default |

## 2. Turn on HTTPS

After the records are live (check with `dig +short crescive.fit`: it should list the four `185.199.x.153` addresses), GitHub issues a certificate, usually within an hour. Then: repo Settings → Pages → tick **Enforce HTTPS**.

## 3. Optional: verify the domain with GitHub

GitHub account (or organisation) Settings → Pages → Add a domain → `crescive.fit`. GitHub shows a `TXT` record (`_github-pages-challenge-florezflow`); add it in Hostinger. This stops anyone else's repo from claiming the domain.

## 4. Support email

`support@crescive.fit` is used in the app and on this site. In Hostinger → Emails, create a forwarder from `support@crescive.fit` to a private address (never a work address). Hostinger adds the `MX` and `TXT` (SPF) records it needs; keep them when you change the records above. Until then, mail to it bounces.
