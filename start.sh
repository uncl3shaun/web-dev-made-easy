#!/usr/bin/env sh
# linux, mac, codespaces, termux: ./start.sh  (болмаса: sh start.sh)
# node жоқ болса өзі жүктеп алады (kinox/.node қалтасына), кейін npm install және іске қосу
cd "$(dirname "$0")/kinox" || exit 1

# node бар ма және 18-ден жаңа ма
node_ok() {
  command -v node >/dev/null 2>&1 && [ "$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null)" -ge 18 ] 2>/dev/null
}

# бұрын жүктелген node болса соны қолданамыз
[ -x .node/bin/node ] && PATH="$PWD/.node/bin:$PATH" && export PATH

if ! node_ok; then
  if [ -n "$TERMUX_VERSION" ] || echo "$PREFIX" | grep -q com.termux; then
    # termux та node pkg арқылы орнатылады
    echo "node жоқ, termux pkg арқылы орнатылып жатыр..."
    pkg install -y nodejs-lts || pkg install -y nodejs || exit 1
  else
    case "$(uname -s)" in
      Linux) os=linux ;;
      Darwin) os=darwin ;;
      *) echo "бұл жүйе танылмады, node ды nodejs.org тан қолмен орнату керек"; exit 1 ;;
    esac
    case "$(uname -m)" in
      x86_64|amd64) arch=x64 ;;
      aarch64|arm64) arch=arm64 ;;
      armv7l) arch=armv7l ;;
      *) echo "процессор танылмады: $(uname -m), node ды қолмен орнату керек"; exit 1 ;;
    esac
    url="https://nodejs.org/dist/latest-v22.x"
    if command -v curl >/dev/null 2>&1; then get="curl -fsSL"; else get="wget -qO-"; fi
    # соңғы node 22 файлының атын табамыз
    file=$($get "$url/SHASUMS256.txt" | grep -o "node-v[0-9.]*-$os-$arch.tar.gz" | head -1)
    [ -n "$file" ] || { echo "node жүктелмеді, интернетті тексеру керек"; exit 1; }
    echo "node жоқ, $file жүктеліп жатыр (бір рет қана)..."
    rm -rf .node && mkdir .node
    $get "$url/$file" | tar xz -C .node --strip-components 1 || { rm -rf .node; echo "node жүктелмеді"; exit 1; }
    PATH="$PWD/.node/bin:$PATH" && export PATH
  fi
fi

echo "node $(node -v)"
[ -d node_modules ] || npm install || exit 1
npm run dev
