# DNS and mail for crescive.fit

DNS and mail for this domain are managed as code in Marco's florezflow repository (`florezflow/florezflow`). Don't change records at the registrar or the DNS host by hand, and don't keep record lists here. To add or change a record, or to change mail, ask in the florezflow project: say the record and why.

What this repo relies on, and florezflow keeps in place:

- `crescive.fit` and `www.crescive.fit` point at GitHub Pages, which serves this repo (the `CNAME` file) with HTTPS enforced. Keep the `CNAME` file; GitHub renews the certificate itself.
- `support@crescive.fit` receives mail.
