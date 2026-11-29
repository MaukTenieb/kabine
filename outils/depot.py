# Kabine : dépose les modèles produits par kabine3d.ipynb dans le dépôt GitHub MaukTenieb/kabine (autorisation GitHub par code d'appareil)
import base64, io, json, os, re, subprocess, tarfile, time, urllib.parse, urllib.request
SORTIE = "/content/out"
if not (os.path.isdir(SORTIE) and os.listdir(SORTIE)):
    from google.colab import _message
    nb = _message.blocking_request("get_ipynb", timeout_sec=120)["ipynb"]
    txt = json.dumps(nb)
    b64 = max(re.findall(r'id=\\"lot\\"[^>]*>([A-Za-z0-9+/=]{1000,})', txt) or re.findall(r'([A-Za-z0-9+/=]{100000,})', txt), key=len)
    os.makedirs(SORTIE, exist_ok=True)
    tarfile.open(fileobj=io.BytesIO(base64.b64decode(b64)), mode="r:gz").extractall(SORTIE)
print("modèles :", sorted(os.listdir(SORTIE)))
def post(url, data):
    r = urllib.request.Request(url, data=urllib.parse.urlencode(data).encode(), headers={"Accept": "application/json"})
    return json.loads(urllib.request.urlopen(r).read())
CID = "178c6fc778ccc68e1d6a"
d = post("https://github.com/login/device/code", {"client_id": CID, "scope": "repo"})
print("CODE GITHUB :", d["user_code"], "sur", d["verification_uri"], flush=True)
tok = None
while not tok:
    time.sleep(d.get("interval", 5) + 1)
    r = post("https://github.com/login/oauth/access_token", {"client_id": CID, "device_code": d["device_code"], "grant_type": "urn:ietf:params:oauth:grant-type:device_code"})
    tok = r.get("access_token")
    if r.get("error") not in (None, "authorization_pending", "slow_down"): raise SystemExit(r)
print("autorisé", flush=True)
D = "/content/kabine"
if not os.path.isdir(D): subprocess.run(["git", "clone", "-q", "--depth", "1", f"https://x-access-token:{tok}@github.com/MaukTenieb/kabine.git", D], check=True)
os.makedirs(f"{D}/modeles", exist_ok=True)
for f in os.listdir(SORTIE): subprocess.run(["cp", f"{SORTIE}/{f}", f"{D}/modeles/{f}"], check=True)
g = lambda *a: subprocess.run(["git", "-C", D, *a], check=True)
g("config", "user.name", "Mauk Tenieb"); g("config", "user.email", "mauktenieb@gmail.com")
if os.path.isdir("/content/img"):
    os.makedirs(f"{D}/img/3d", exist_ok=True)
    for f in os.listdir("/content/img"): subprocess.run(["cp", f"/content/img/{f}", f"{D}/img/3d/{f}"], check=True)
    g("add", "img/3d")
g("add", "modeles"); g("commit", "-q", "-m", "Modèles 3D : " + ", ".join(sorted(f[:-4] for f in os.listdir(SORTIE))) + " (Hunyuan3D 2 mini, d'après les planches)")
g("push", "-q", "origin", "HEAD:main")
print("déposé dans le dépôt")
