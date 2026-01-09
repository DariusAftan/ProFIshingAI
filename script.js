// ==================== PARTEA 1: COS DE CUMPARATURI ====================

// Obiect pentru stocarea cosului
let cos = JSON.parse(localStorage.getItem('cos')) || [];

// Constante
const PRET_TRANSPORT = 25;
const LIMITA_TRANSPORT_GRATUIT = 500;

// Functie pentru salvarea cosului in localStorage
function salveazaCos() {
    localStorage.setItem('cos', JSON.stringify(cos));
}

// Functie pentru adaugarea unui produs in cos
function adaugaInCos(produs) {
    const produsExistent = cos.find(p => p.id === produs.id);
    
    if (produsExistent) {
        produsExistent.cantitate++;
    } else {
        cos.push({
            id: produs.id,
            nume: produs.nume,
            pret: produs.pret,
            imagine: produs.imagine,
            cantitate: 1
        });
    }
    
    salveazaCos();
    actualizeazaCos();
    afiseazaNotificare('Produs adaugat in cos!');
}

// Functie pentru eliminarea unui produs din cos
function stergedinCos(id) {
    cos = cos.filter(produs => produs.id !== id);
    salveazaCos();
    actualizeazaCos();
}

// Functie pentru modificarea cantitatii unui produs
function modificaCantitate(id, cantitate) {
    const produs = cos.find(p => p.id === id);
    if (produs) {
        produs.cantitate = parseInt(cantitate);
        if (produs.cantitate <= 0) {
            stergedinCos(id);
        } else {
            salveazaCos();
            actualizeazaCos();
        }
    }
}

// Functie pentru calcularea subtotalului
function calculeazaSubtotal() {
    return cos.reduce((total, produs) => total + (produs.pret * produs.cantitate), 0);
}

// Functie pentru calcularea transportului
function calculeazaTransport() {
    const subtotal = calculeazaSubtotal();
    return subtotal >= LIMITA_TRANSPORT_GRATUIT ? 0 : PRET_TRANSPORT;
}

// Functie pentru calcularea totalului
function calculeazaTotal() {
    return calculeazaSubtotal() + calculeazaTransport();
}

// Functie pentru afisarea cosului
function actualizeazaCos() {
    const cosGol = document.getElementById('cos-gol');
    const produseLista = document.getElementById('produse-lista');
    const subtotalElement = document.getElementById('subtotal');
    const transportElement = document.getElementById('transport');
    const totalElement = document.getElementById('total');
    
    if (cos.length === 0) {
        if (cosGol) cosGol.style.display = 'block';
        if (produseLista) produseLista.style.display = 'none';
    } else {
        if (cosGol) cosGol.style.display = 'none';
        if (produseLista) {
            produseLista.style.display = 'flex';
            produseLista.innerHTML = '';
            
            cos.forEach(produs => {
                const produsElement = creeazaElementProdus(produs);
                produseLista.appendChild(produsElement);
            });
        }
    }
    
    // Actualizeaza sumarul
    const subtotal = calculeazaSubtotal();
    const transport = calculeazaTransport();
    const total = calculeazaTotal();
    
    if (subtotalElement) subtotalElement.textContent = `${subtotal} RON`;
    if (transportElement) {
        if (transport === 0) {
            transportElement.innerHTML = '<span style="color: #2FBF91; font-weight: bold;">GRATUIT</span>';
        } else {
            transportElement.textContent = `${transport} RON`;
        }
    }
    if (totalElement) totalElement.textContent = `${total} RON`;
}

// Functie pentru crearea elementului HTML al unui produs din cos
function creeazaElementProdus(produs) {
    const div = document.createElement('div');
    div.className = 'cos-produs-item';
    div.dataset.id = produs.id;
    
    const pretTotal = produs.pret * produs.cantitate;
    
    div.innerHTML = `
        <img src="${produs.imagine}" alt="${produs.nume}">
        <div class="produs-detalii">
            <h3>${produs.nume}</h3>
            <p class="pret-unitar">${produs.pret} RON</p>
        </div>
        <div class="produs-cantitate">
            <button class="btn-minus" onclick="modificaCantitate('${produs.id}', ${produs.cantitate - 1})">-</button>
            <input type="number" value="${produs.cantitate}" min="1" class="cantitate-input" 
                   onchange="modificaCantitate('${produs.id}', this.value)">
            <button class="btn-plus" onclick="modificaCantitate('${produs.id}', ${produs.cantitate + 1})">+</button>
        </div>
        <div class="produs-total">
            <p class="pret-total">${pretTotal} RON</p>
        </div>
        <button class="btn-sterge" onclick="stergedinCos('${produs.id}')">×</button>
    `;
    
    return div;
}

// Functie pentru golirea cosului
function golestecos() {
    if (cos.length === 0) {
        afiseazaNotificare('Cosul este deja gol!', 'info');
        return;
    }
    
    if (confirm('Sigur doresti sa golesti cosul?')) {
        cos = [];
        salveazaCos();
        actualizeazaCos();
        afiseazaNotificare('Cosul a fost golit!', 'success');
    }
}

// Functie pentru finalizarea comenzii
function finalizeazaComanda() {
    if (cos.length === 0) {
        afiseazaNotificare('Cosul este gol! Adauga produse inainte de a finaliza comanda.', 'error');
        return;
    }
    
    const total = calculeazaTotal();
    alert(`Comanda finalizata cu succes!\nTotal de plata: ${total} RON\n\nMultumim pentru comanda!`);
    
    // Goleste cosul dupa finalizare
    cos = [];
    salveazaCos();
    actualizeazaCos();
}

// Functie pentru afisarea notificarilor
function afiseazaNotificare(mesaj, tip = 'success') {
    const notificare = document.createElement('div');
    notificare.className = `notificare notificare-${tip}`;
    notificare.textContent = mesaj;
    notificare.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background-color: ${tip === 'success' ? '#2FBF91' : tip === 'error' ? '#e74c3c' : '#3498db'};
        color: white;
        padding: 1rem 2rem;
        border-radius: 5px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notificare);
    
    setTimeout(() => {
        notificare.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notificare.remove(), 300);
    }, 3000);
}

// ==================== PARTEA 2: FILTRARE PRODUSE ====================

// Obiect cu toate produsele si categoriile
const produse = {
    lansete: [
        { id: 'lanseta1', nume: 'Lanseta Profesionala Carbon', pret: 299, imagine: 'images/produse/lanseta1.png' },
        { id: 'lanseta2', nume: 'Lanseta Telescopica', pret: 189, imagine: 'images/produse/lanseta2.png' },
        { id: 'lanseta3', nume: 'Lanseta Spinning Premium', pret: 349, imagine: 'images/produse/lanseta3.png' },
        { id: 'lanseta4', nume: 'Lanseta Feeder Expert', pret: 279, imagine: 'images/produse/lanseta4.png' }
    ],
    mulinete: [
        { id: 'mulineta1', nume: 'Mulineta Spinning 3000', pret: 199, imagine: 'images/produse/mulineta1.png' },
        { id: 'mulineta2', nume: 'Mulineta Feeder 4000', pret: 249, imagine: 'images/produse/mulineta2.png' },
        { id: 'mulineta3', nume: 'Mulineta Carp 5000', pret: 299, imagine: 'images/produse/mulineta3.png' },
        { id: 'mulineta4', nume: 'Mulineta Compact 2500', pret: 179, imagine: 'images/produse/mulineta4.png' }
    ],
    fire: [
        { id: 'fir1', nume: 'Fir Monofilament 0.25mm', pret: 45, imagine: 'images/produse/fir1.png' },
        { id: 'fir2', nume: 'Fir Impletit 0.18mm', pret: 89, imagine: 'images/produse/fir2.png' },
        { id: 'fir3', nume: 'Fir Fluorocarbon 0.22mm', pret: 65, imagine: 'images/produse/fir3.png' },
        { id: 'fir4', nume: 'Fir Carp 0.30mm', pret: 55, imagine: 'images/produse/fir4.png' }
    ],
    carlige: [
        { id: 'carlig1', nume: 'Set Carlige Universale', pret: 25, imagine: 'images/produse/carlig1.png' },
        { id: 'carlig2', nume: 'Carlige Carp Premium', pret: 35, imagine: 'images/produse/carlig2.png' },
        { id: 'accesoriu1', nume: 'Kit Accesorii Montaje', pret: 49, imagine: 'images/produse/accesoriu1.png' },
        { id: 'accesoriu2', nume: 'Set Plumbi Diverse', pret: 39, imagine: 'images/produse/accesoriu2.png' }
    ],
    nade: [
        { id: 'nada1', nume: 'Nada Artificiala Wobbler', pret: 29, imagine: 'images/produse/nada1.png' },
        { id: 'nada2', nume: 'Nada Rotativa Spinner', pret: 19, imagine: 'images/produse/nada2.png' },
        { id: 'momeala1', nume: 'Momeala Siliconica Set', pret: 35, imagine: 'images/produse/momeala1.png' },
        { id: 'momeala2', nume: 'Boilies Mix Arome', pret: 45, imagine: 'images/produse/momeala2.png' }
    ],
    pachete: [
        { id: 'pachet1', nume: 'Pachet Start Spinning', pret: 399, imagine: 'images/produse/pachet1.jpg' },
        { id: 'pachet2', nume: 'Pachet Complet Feeder', pret: 449, imagine: 'images/produse/pachet2.jpg' },
        { id: 'pachet3', nume: 'Pachet Junior Pescuit', pret: 299, imagine: 'images/produse/pachet3.jpg' },
        { id: 'pachet4', nume: 'Pachet Carp Starter', pret: 549, imagine: 'images/produse/pachet4.jpg' }
    ],
    scaune: [
        { id: 'scaun1', nume: 'Scaun Pescuit Pliabil', pret: 149, imagine: 'images/produse/scaun1.png' },
        { id: 'scaun2', nume: 'Scaun Confort Premium', pret: 249, imagine: 'images/produse/scaun2.png' },
        { id: 'suport1', nume: 'Suport Lansete Triplu', pret: 89, imagine: 'images/produse/suport1.png' },
        { id: 'suport2', nume: 'Rod Pod Profesional', pret: 199, imagine: 'images/produse/suport2.png' }
    ]
};

// Variabile pentru filtrare
let categorieSelectata = 'toate';
let intervalPret = { min: 0, max: 1000 };

// Functie pentru obtinerea tuturor produselor
function obtineToateProdusele() {
    let toateProdusele = [];
    for (let categorie in produse) {
        toateProdusele = toateProdusele.concat(produse[categorie].map(p => ({...p, categorie})));
    }
    return toateProdusele;
}

// Functie pentru filtrarea produselor
function filtreazaProduse() {
    let produseFiltrate = [];
    
    // Filtreaza dupa categorie
    if (categorieSelectata === 'toate') {
        produseFiltrate = obtineToateProdusele();
    } else {
        produseFiltrate = (produse[categorieSelectata] || []).map(p => ({...p, categorie: categorieSelectata}));
    }
    
    // Filtreaza dupa pret
    produseFiltrate = produseFiltrate.filter(produs => 
        produs.pret >= intervalPret.min && produs.pret <= intervalPret.max
    );
    
    afiseazaProduse(produseFiltrate);
}

// Functie pentru afisarea produselor filtrate
function afiseazaProduse(produseFiltrate) {
    const sectiuniCategorii = document.querySelectorAll('.categorie-produse');
    
    // Verifica daca trebuie sa afisam toate sau sa filtram
    const esteFiltrareActiva = categorieSelectata !== 'toate' || 
                               intervalPret.min !== 0 || 
                               intervalPret.max !== 1000;
    
    if (!esteFiltrareActiva) {
        // Afiseaza toate categoriile normal
        sectiuniCategorii.forEach(sectiune => {
            sectiune.style.display = 'block';
        });
        
        // Sterge sectiunea filtrata daca existe
        const sectiuneFiltrata = document.getElementById('sectiune-filtrata');
        if (sectiuneFiltrata) {
            sectiuneFiltrata.remove();
        }
        
        actualizeazaNumarProduse(null);
        return;
    }
    
    // Ascunde toate sectiunile originale
    sectiuniCategorii.forEach(sectiune => {
        sectiune.style.display = 'none';
    });
    
    // Creaza sau actualizeaza sectiunea pentru produsele filtrate
    let sectiuneFiltrata = document.getElementById('sectiune-filtrata');
    
    if (!sectiuneFiltrata) {
        sectiuneFiltrata = document.createElement('section');
        sectiuneFiltrata.id = 'sectiune-filtrata';
        sectiuneFiltrata.className = 'categorie-produse';
        const produseContainer = document.querySelector('.produse-page');
        const primaSectiune = produseContainer.querySelector('.categorie-produse');
        if (primaSectiune) {
            produseContainer.insertBefore(sectiuneFiltrata, primaSectiune);
        } else {
            produseContainer.appendChild(sectiuneFiltrata);
        }
    }
    
    sectiuneFiltrata.style.display = 'block';
    
    if (produseFiltrate.length === 0) {
        sectiuneFiltrata.innerHTML = `
            <h2>Rezultate Filtrare</h2>
            <div style="text-align: center; padding: 3rem; background: #fff; border-radius: 10px; margin-top: 1rem;">
                <p style="color: #555; font-size: 1.2rem;">Nu au fost gasite produse care sa corespunda criteriilor de filtrare.</p>
                <button onclick="reseteazaFiltre()" class="btn-continua" style="margin-top: 1rem;">Reseteaza filtrele</button>
            </div>
        `;
    } else {
        sectiuneFiltrata.innerHTML = `
            <h2>Rezultate Filtrare (${produseFiltrate.length} produse)</h2>
            <div class="produse-grid">
                ${produseFiltrate.map(produs => `
                    <article class="produs-card" data-id="${produs.id}" data-categorie="${produs.categorie}">
                        <img src="${produs.imagine}" alt="${produs.nume}">
                        <h3>${produs.nume}</h3>
                        <p class="pret">${produs.pret} RON</p>
                        <button class="btn-adauga">Adauga in cos</button>
                    </article>
                `).join('')}
            </div>
        `;
        
        // Re-atasare event listeners pentru butoanele de adaugare
        atasareEventListeners();
    }
    
    actualizeazaNumarProduse(produseFiltrate.length);
}

// Functie pentru actualizarea numarului de produse afisate
function actualizeazaNumarProduse(numar) {
    const contorProduse = document.getElementById('contor-produse');
    if (contorProduse) {
        if (numar === null) {
            contorProduse.textContent = '';
        } else {
            contorProduse.textContent = `Afiseaza ${numar} ${numar === 1 ? 'produs' : 'produse'}`;
        }
    }
}

// Functie pentru resetarea filtrelor
function reseteazaFiltre() {
    categorieSelectata = 'toate';
    intervalPret = { min: 0, max: 1000 };
    
    const categorieFiltru = document.getElementById('categorie-filtru');
    const pretMin = document.getElementById('pret-min');
    const pretMax = document.getElementById('pret-max');
    const valoarePretMin = document.getElementById('valoare-pret-min');
    const valoarePretMax = document.getElementById('valoare-pret-max');
    
    if (categorieFiltru) categorieFiltru.value = 'toate';
    if (pretMin) pretMin.value = '0';
    if (pretMax) pretMax.value = '1000';
    if (valoarePretMin) valoarePretMin.textContent = '0';
    if (valoarePretMax) valoarePretMax.textContent = '1000';
    
    filtreazaProduse();
}

// Functie pentru atasarea event listeners
function atasareEventListeners() {
    const butoaneAdauga = document.querySelectorAll('.btn-adauga');
    
    butoaneAdauga.forEach(buton => {
        buton.removeEventListener('click', handleAdaugaInCos);
        buton.addEventListener('click', handleAdaugaInCos);
    });
}

function handleAdaugaInCos(event) {
    const card = this.closest('.produs-card');
    const imagine = card.querySelector('img').src;
    const nume = card.querySelector('h3').textContent;
    const pretText = card.querySelector('.pret').textContent;
    const pret = parseFloat(pretText.replace(' RON', ''));
    
    const id = nume.toLowerCase().replace(/\s+/g, '-').replace(/\./g, '');
    
    const produs = {
        id: id,
        nume: nume,
        pret: pret,
        imagine: imagine
    };
    
    adaugaInCos(produs);
}

// ==================== PARTEA 3: EVENT LISTENERS GENERALE ====================

// Event listeners pentru pagina cos.html
if (document.getElementById('btn-goleste')) {
    document.getElementById('btn-goleste').addEventListener('click', golestecos);
}

if (document.getElementById('btn-finalizeaza')) {
    document.getElementById('btn-finalizeaza').addEventListener('click', finalizeazaComanda);
}

// Event listeners la incarcarea paginii
document.addEventListener('DOMContentLoaded', function() {
    // Actualizeaza cosul la incarcare pe pagina cosul-meu.html
    if (window.location.pathname.includes('cosul-meu.html')) {
        actualizeazaCos();
    }
    
    // Initializeaza filtrele pe pagina produse.html
    if (window.location.pathname.includes('produse.html')) {
        console.log('Initializare filtru produse...');
        
        // Event listener pentru filtrul de categorie
        const categorieFiltru = document.getElementById('categorie-filtru');
        if (categorieFiltru) {
            categorieFiltru.addEventListener('change', function() {
                categorieSelectata = this.value;
                console.log('Categorie selectata:', categorieSelectata);
                filtreazaProduse();
            });
        }
        
        // Event listeners pentru filtrele de pret
        const pretMin = document.getElementById('pret-min');
        const pretMax = document.getElementById('pret-max');
        
        if (pretMin) {
            pretMin.addEventListener('input', function() {
                intervalPret.min = parseInt(this.value);
                const valoarePretMin = document.getElementById('valoare-pret-min');
                if (valoarePretMin) valoarePretMin.textContent = this.value;
                console.log('Pret min:', intervalPret.min);
                filtreazaProduse();
            });
        }
        
        if (pretMax) {
            pretMax.addEventListener('input', function() {
                intervalPret.max = parseInt(this.value);
                const valoarePretMax = document.getElementById('valoare-pret-max');
                if (valoarePretMax) valoarePretMax.textContent = this.value;
                console.log('Pret max:', intervalPret.max);
                filtreazaProduse();
            });
        }
        
        // Event listener pentru butonul de resetare
        const btnReset = document.getElementById('btn-reset-filtre');
        if (btnReset) {
            btnReset.addEventListener('click', reseteazaFiltre);
        }
    }
    
    // Adauga event listeners pentru toate butoanele de adaugare in cos
    atasareEventListeners();
});

// Animatii CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);