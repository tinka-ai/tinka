# Tinka — integrare pe site

Componentă Web Component în JavaScript simplu, fără biblioteci externe. Include imaginea reală a lui Tinka, cele nouă animații și cele șaisprezece direcții ale privirii. Nu necesită cont ChatGPT, cheie API sau conexiune la pluginul Pets.

## Fișiere

- `tinka.js`: întregul cod al componentei.
- `tinka-spritesheet.png`: imaginea transparentă 1536 × 2288 pixeli, necesară animațiilor.
- `index.html`: exemplu complet cu butoane pentru fiecare stare.
- `demo-mobile.png`: captură a exemplului verificat în browser.

## Integrare rapidă

Copiază `tinka.js` și `tinka-spritesheet.png` în directorul public `/tinka/` al site-ului. Adaugă aceste două elemente în HTML, o singură dată:

```html
<script src="/tinka/tinka.js" defer></script>
<tinka-pet id="tinka" size="112" closable></tinka-pet>
```

Imaginea se încarcă automat din același director ca scriptul. Numele directoarelor pot fi schimbate dacă modifici adresa scriptului. Pentru o imagine într-un alt loc, folosește atributul `src`:

```html
<script src="/assets/tinka.js" defer></script>
<tinka-pet
  id="tinka"
  src="/images/tinka-spritesheet.png"
  size="112"
  closable
></tinka-pet>
```

Implicit apare în dreapta jos. Apăsarea produce salutul; tragerea îl mută în fereastră; cursorul controlează privirea când starea este `idle`. Stilurile interne sunt izolate în Shadow DOM.

## Poziție și dimensiune

```html
<style>
  #tinka {
    right: 20px;
    bottom: 20px;
    --tinka-z-index: 1200;
  }
</style>
<tinka-pet id="tinka" size="128" closable></tinka-pet>
```

`size` reprezintă lățimea celulei sprite în pixeli; interval acceptat 48–384. Personajul are spațiu transparent în interiorul celulei pentru salt. Înălțimea se calculează automat.

Pentru a-l integra într-un articol, card sau alt container, folosește `inline`:

```html
<div class="mascota">
  <tinka-pet inline size="144" no-drag></tinka-pet>
</div>
```

Componenta în mod `inline` nu poate fi trasă. Evită să pui varianta fixă într-un container cu `transform`, deoarece acesta poate schimba referința poziționării fixe; pune componenta direct în `body` pentru suprapunere pe întregul site.

## Atribute

| Atribut | Efect |
| --- | --- |
| `src` | Adresa imaginii sprite. Implicit: lângă script. |
| `size="112"` | Lățimea celulei sprite, în pixeli. |
| `state="waiting"` | Starea inițială, citită la conectarea componentei. |
| `inline` | Poziționare în fluxul normal al paginii. |
| `no-follow` | Dezactivează urmărirea cursorului. |
| `no-drag` | Dezactivează mutarea prin tragere. |
| `closable` | Afișează butonul de ascundere. |
| `label` | Etichetă accesibilă personalizată pentru butonul personajului. |
| `hidden` | Ascuns inițial; pentru afișare din cod folosește `show()`. |

Pentru schimbarea stării după încărcare folosește metoda `setState()`, nu modificarea atributului `state`.

## Comenzi JavaScript

Așteaptă înregistrarea componentei înainte să îi apelezi metodele:

```html
<script>
  customElements.whenDefined('tinka-pet').then(() => {
    const tinka = document.getElementById('tinka');
    tinka.setState('waving');
  });
</script>
```

```js
const tinka = document.getElementById('tinka');

tinka.setState('idle');
tinka.setState('waving');
tinka.setState('jumping');
tinka.setState('waiting');
tinka.setState('running');
tinka.setState('review');
tinka.setState('failed');
tinka.setState('running-left');
tinka.setState('running-right');

tinka.show();
tinka.hide();

console.log(tinka.state);
console.log(tinka.states);
```

Comenzile de mai sus sunt exemple independente: fiecare `setState()` înlocuiește imediat animația curentă. Nu constituie o coadă de animații.

| Stare | Semnificație | Comportament implicit |
| --- | --- | --- |
| `idle` | Repaus, clipit; privește spre cursor | Repetă |
| `running-right` | Alergare spre dreapta | Repetă |
| `running-left` | Alergare spre stânga | Repetă |
| `waving` | Salut | O singură redare, apoi `idle` |
| `jumping` | Salt | O singură redare, apoi `idle` |
| `failed` | Reacție la eroare | O singură redare, apoi `idle` |
| `waiting` | Așteaptă o decizie sau un răspuns | Repetă |
| `running` | Lucrează sau procesează; fără alergare | Repetă |
| `review` | Verifică rezultatul | Repetă |

Poți suprascrie repetarea pentru orice stare:

```js
tinka.setState('jumping', { loop: true });
tinka.setState('review', { loop: false });
```

Pentru eliminare completă din pagină:

```js
tinka.destroy();
```

Eliminarea componentei oprește temporizatoarele și ascultătorii de evenimente. Preferința de sistem pentru mișcare redusă este respectată, iar animațiile se suspendă când fila nu este vizibilă. Poziția mutată nu este salvată între reîncărcări.

## Legarea de o operațiune a site-ului

Această funcție primește operațiunea reală a aplicației tale, îi afișează starea și păstrează rezultatul sau eroarea:

```js
async function executaCuTinka(operatiune) {
  await customElements.whenDefined('tinka-pet');
  const tinka = document.getElementById('tinka');
  tinka.show().setState('running');
  try {
    const rezultat = await operatiune();
    tinka.setState('review', { loop: false });
    return rezultat;
  } catch (eroare) {
    tinka.setState('failed');
    throw eroare;
  }
}
```

Conectează funcția la o acțiune existentă a site-ului, trecându-i o funcție care întoarce un rezultat sau un Promise. Componenta nu trimite singură date la server și nu include un chatbot.

## Evenimente

```js
const tinka = document.getElementById('tinka');

tinka.addEventListener('tinka-ready', event => {
  console.log('Imagine încărcată:', event.detail.src);
});

tinka.addEventListener('tinka-statechange', event => {
  console.log('Stare:', event.detail.state);
});

tinka.addEventListener('tinka-move', event => {
  console.log('Poziție:', event.detail.x, event.detail.y);
});

tinka.addEventListener('tinka-click', () => {
  console.log('Tinka a fost apăsat.');
});

tinka.addEventListener('tinka-hide', () => {
  console.log('Tinka a fost ascuns.');
});

tinka.addEventListener('tinka-error', event => {
  console.error(event.detail.message);
});
```

Ascultătorul `tinka-ready` trebuie înregistrat înainte de încărcarea imaginii dacă vrei să primești primul eveniment. Metodele pot fi apelate după `whenDefined()` chiar dacă imaginea încă se încarcă.

## WordPress

Încarcă fișierele în același director public. Inserează etichetele de integrare rapidă în footer sau prin mecanismul temei pentru cod personalizat. Dacă editorul elimină etichetele `script` din blocurile HTML, încarcă scriptul prin tema site-ului ori un instrument de inserare a scripturilor și păstrează elementul `tinka-pet` în blocul HTML.

## React / Next.js

Pune cele două fișiere în `public/tinka/`. Exemplul complet de componentă Next.js de mai jos evită declararea unui tip JSX nou pentru elementul personalizat:

```jsx
'use client';

import { createElement, useRef } from 'react';
import Script from 'next/script';

export default function TinkaWidget() {
  const petRef = useRef(null);

  async function saluta() {
    await customElements.whenDefined('tinka-pet');
    petRef.current?.setState('waving');
  }

  return (
    <>
      <Script src="/tinka/tinka.js" strategy="afterInteractive" />
      {createElement('tinka-pet', {
        ref: petRef,
        size: '112',
        closable: '',
        src: '/tinka/tinka-spritesheet.png'
      })}
      <button type="button" onClick={saluta}>Salută cu Tinka</button>
    </>
  );
}
```

Pentru React fără Next.js încarcă scriptul în HTML-ul principal și folosește același element prin `createElement()`; nu este nevoie de componenta `Script` din Next.js.

## Verificare

Exemplul a fost verificat automat într-un browser Chromium: încărcarea imaginii, avansarea animației, revenirea la repaus, direcțiile cursorului, tragerea, ascunderea/afișarea, mișcarea redusă, încadrarea pe un ecran de 390 px și reconectarea componentei. Nu au fost detectate erori JavaScript în aceste scenarii.
