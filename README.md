# mariopce.github.io

Personal portfolio of Mariusz Saramak — Android engineer, Łódź.

- GitHub Pages: https://mariopce.github.io
- Own domain (OVH hosting): https://saramak.pl

Plain HTML/CSS/JS — no build step, no dependencies.

## Structure

```
index.html                    portfolio and contact information
style.css                     responsive styles
robot.js                      animated robot
motion.js                     sculpture controls, animation and navigation
old-page/                     previous portfolio and its assets
codelabs/tomtom-android-sdk/  shared TomTom Maps SDK codelab
scripts/deploy-ovh.sh         upload to OVH (saramak.pl)
```

## Preview locally

```bash
python3 -m http.server 4173
```

Open http://localhost:4173/ or http://localhost:4173/old-page/.

## Upload to GitHub Pages (mariopce.github.io)

GitHub Pages serves the `master` branch root, so publishing is just a push:

```bash
git add -A
git commit -m "Update portfolio"
git push origin master
```

The page updates about a minute after the push. Build status:
repo → Settings → Pages, or `gh api repos/mariopce/mariopce.github.io/pages/builds/latest`.

The remote uses the `github.com-mariopce` SSH alias from `~/.ssh/config`, so the push
goes out with the personal key, not the work account:

```bash
git remote set-url origin git@github.com-mariopce:mariopce/mariopce.github.io.git
```

## Upload to OVH (saramak.pl)

saramak.pl is hosted on OVH web hosting, separately from GitHub Pages — after a push,
upload the page there too.

### One-time setup

1. Copy the example config and fill in your FTP login from the OVH panel
   (Web Cloud → Hosting plans → saramak.pl → **FTP - SSH** tab):

   ```bash
   cp .deploy.env.example .deploy.env
   ```

   `.deploy.env` is git-ignored. Never put the password in it.
2. In the same tab, check that SFTP/SSH is enabled for that login. Starter/Perso plans
   usually allow only FTP — then use the `--ftp` option below.

### Upload

Commit first — the script uploads the last commit (`HEAD`), not unsaved edits.

```bash
scripts/deploy-ovh.sh
```

The script uploads the styles, scripts, archive and codelabs before replacing
the main index. Existing unrelated files stay in place. Use
`scripts/deploy-ovh.sh --list` to check the destination without uploading.
On first connection, verify the host key with OVH and accept it using
interactive SFTP. Enter the password when prompted or supply `OVH_PASS`
through your local secret manager for SFTP.

If the plan has no SFTP, use FTP over TLS (needs `brew install lftp`):

```bash
scripts/deploy-ovh.sh --ftp
```

### Troubleshooting

- **Permission denied (publickey,password)** — wrong password or SFTP not enabled for the
  login. Reset the password in the FTP - SSH tab (takes a few minutes to apply) or use `--ftp`.
  Don't retry many times in a row: OVH can temporarily block your IP.
- **Still 403 Forbidden on saramak.pl** — the files went to the wrong folder. The web root
  for the domain is shown in Web Cloud → Hosting plans → **Multisite**; set `OVH_DIR`
  in `.deploy.env` to it.
- **Old page still shown** — hard refresh (Cmd+Shift+R); OVH caches for a short while.
