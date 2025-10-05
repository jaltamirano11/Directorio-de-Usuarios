
const btnGuardar = document.getElementById('btnGuardar')
// ┌────── 1. NOMBRE DE TU BASE (cambia por el nombre de tu proyecto)
const DB_NAME = 'personas-db';   // ← MODIFICAR

// ┌────── 2. NOMBRE DE LA TABLA (cambia por tu entidad)
const STORE   = 'usuarios';           // ← MODIFICAR

// ┌────── 3. VERSIÓN: súbela en +1 si cambias estructura (columnas, índices)
const VERSION = 1;                 // ← MODIFICAR (solo cuando toques esquema) para que actualice

// ┌────── 4. SELECTOR del <ul> / <div> donde pintarás la lista
const LISTA_SELECTOR = '#lista';   // ← MODIFICAR


/* ========================================================================
   VARIABLES GLOBALES (NO TOCAR)
   ========================================================================
   db      -> conexión abierta a IndexedDB
   editId  -> id del registro que estamos editando (null = alta)
   listaEl -> elemento del DOM donde se pintan los resultados
   ======================================================================== */
let db;
let editId = null;
const listaEl = document.querySelector(LISTA_SELECTOR);

/* ========================================================================
   1. ABRIR (o crear) LA BASE DE DATOS
   ========================================================================
   Línea a línea:
   ------------------------------------------------------------------------ */
async function abrirDB() {
    // 1ª llamada a la librería idb → abre o crea la base
    db = await idb.openDB(DB_NAME, VERSION, {
        /* 2ª param → función que SOLO corre cuando la BD no existe
           o cuando VERSION es mayor que la anterior */
        upgrade(db, oldV, newV, tx) {
            // Si la tabla NO existe → la creamos
            if (!db.objectStoreNames.contains(STORE)) {
                // createObjectStore(nombreTabla, {clavePrimaria, autoincremental})
                const store = db.createObjectStore(STORE, { keyPath: 'id', autoIncrement: true });
                /* OPCIONAL: crea índices para buscar más rápido
                   Ejemplo: store.createIndex('idx_nombre', 'nombre', {unique: false}); */
            }
            /* Si en VERSION 2 añades más índices o tablas,
               vuelves aquí y los creas dentro de este if/else */
        }
    });
}

/* ========================================================================
   2. CRUD BÁSICO (NO TOCAR SALVO NOMBRES DE FUNCIÓN si quieres)
   ========================================================================
   create -> add
   read   -> getAll / getById
   update -> put
   delete -> delete
   ------------------------------------------------------------------------ */

/* 2.1 CREATE ------------------------------------------------------------- */
async function crearRegistro(datos) {
    const tx = db.transaction(STORE, 'readwrite');
    const id = await tx.store.add(datos); // ← inserta y devuelve el id nuevo
    await tx.done;
    return id;
}

/* 2.2 READ (todos) ------------------------------------------------------- */
async function leerTodos() {
    const tx = db.transaction(STORE, 'readonly');
    const usuarios = await tx.store.getAll(); // ← array completo
    await tx.done;
    return usuarios;
}

/* 2.3 READ (uno solo) ---------------------------------------------------- */
async function leerPorId(id) {
    const tx = db.transaction(STORE, 'readonly');
    const reg = await tx.store.get(id); // ← objeto o undefined
    await tx.done;
    return reg;
}

/* 2.4 UPDATE ------------------------------------------------------------- */
async function actualizarRegistro(datos) {
    const tx = db.transaction(STORE, 'readwrite');
    await tx.store.put(datos); // ← necesita datos.id
    await tx.done;
}

/* 2.5 DELETE ------------------------------------------------------------- */
async function borrarRegistro(id) {
    const tx = db.transaction(STORE, 'readwrite');
    await tx.store.delete(id);
    await tx.done;
}

/* ========================================================================
   3. PINTAR LA LISTA (MODIFICAR SOLO HTML / CAMPOS)
   ========================================================================
   Aquí decides qué campos mostrar y qué botones poner.
   ------------------------------------------------------------------------ */
async function pintarLista() {
    const usuarios = await leerTodos();
    listaEl.innerHTML = ''; // limpia viejo contenido

    usuarios.forEach(u => {
        // 3.1 Crear elemento visual (puede ser <li>, <tr>, <article>, etc.)
        const div = document.createElement('div');
        // 3.2 Mostrar los campos que TU proyecto necesite (MODIFICAR)
        div.textContent = `${u.nombre || ''} – ${u.telefono || ''} – ${u.ciudad}`;

        // 3.3 Botón EDITAR
        const btnEdit = document.createElement('button');
        btnEdit.textContent = 'Editar';
        btnEdit.onclick = () => cargarFormulario(u); // ver sección 5

        // 3.4 Botón BORRAR
        const btn = document.createElement('button');
        btn.textContent = 'Borrar';
        btn.onclick = async () => {
            await borrarRegistro(u.id);
            await pintarLista(); // refresca
        };

        // 3.5 Añadir botones al item y item a la lista


        div.append(btn);
            div.appendChild(btnEdit)
        listaEl.appendChild(div);
    });
}

/* ========================================================================
   4. MANEJO DEL FORMULARIO (MODIFICAR SELECTORES y CAMPOS)
   ========================================================================
   ------------------------------------------------------------------------ */
// 4.1 Selectores (cambia los IDs por los de TU html)
const formulario      = document.querySelector('#formDirectorio'); // ← MODIFICAR
const btnEnvio        = document.querySelector('#btnGuardar'); // ← MODIFICAR
const campos = { // ← MODIFICAR: un objeto con los inputs de TU form
    nombre:  document.querySelector('#nombre'),
    telefono: document.querySelector('#telefono'),
    ciudad:  document.querySelector('#ciudad')
};

// 4.2 Escuchar envío
formulario.addEventListener('submit', async e => {
    e.preventDefault();

    // 4.3 Armar objeto con los valores del form (MODIFICAR nombres)
    const datos = {
        nombre:   campos.nombre.value.trim(),
        telefono: campos.telefono.value,
        ciudad:   campos.ciudad.value.trim()
    };

    // 4.4 Si estamos editando, añadimos el id
    if (editId) datos.id = editId;

    // 4.5 Guardar (add o put)
    editId ? await actualizarRegistro(datos)
           : await crearRegistro(datos);

    // 4.6 Resetear estado y form
    editId = null;
    btnEnvio.textContent = 'Agregar Usuario'; // texto inicial
    formulario.reset();
    await pintarLista(); // refresca
});

/* ========================================================================
   5. CARGAR FORMULARIO EN MODO EDICIÓN (NO TOCAR)
   ========================================================================
   ------------------------------------------------------------------------ */
function cargarFormulario(reg) {
    editId = reg.id; // guardamos id
    // Rellenamos los inputs (MODIFICAR nombres de campos)
    campos.nombre.value  = reg.nombre  || '';
    campos.telefono.value = reg.telefono || '';
    campos.ciudad.value  = reg.ciudad  || '';
    btnEnvio.textContent = 'Guardar cambios'; // feedback visual
}

/* ========================================================================
   6. ARRANCAR LA APLICACIÓN (NO TOCAR)
   ========================================================================
   ------------------------------------------------------------------------ */
window.addEventListener('DOMContentLoaded', async () => {
    await abrirDB();
    await pintarLista();
})