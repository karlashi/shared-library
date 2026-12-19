import { Header } from '../components/Header'

export function ChangelogPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <Header />
        <h1 className="mb-6 text-2xl font-semibold text-gray-900">🕘 Novedades</h1>

        <div className="space-y-8 text-gray-700">
          <div>
            <h2 className="mb-2 font-semibold text-gray-900">19 de diciembre de 2026</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>🔎 Búsqueda más precisa: ahora busca coincidencias exactas (sin importar mayúsculas ni tildes) en título, autor, etiquetas y descripción. Ya no aparecen libros que no tienen nada que ver con lo que escribiste; solo se toleran errores de escritura en palabras de 5 letras o más, y únicamente en título, autor y etiquetas.</li>
            </ul>
          </div>

          <div>
            <h2 className="mb-2 font-semibold text-gray-900">13 de diciembre de 2026</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>⚙️ Nueva página de Administración (solo para administradores): ahora se pueden aprobar o rechazar miembros, dar o quitar permisos de admin, desactivar cuentas y configurar el enlace del grupo de WhatsApp y el mensaje de pedir prestado, todo desde la app.</li>
              <li>👋 Al crear una cuenta ahora se avisa de que un administrador la revisará antes de poder pedir prestado o añadir libros. Este aviso y el mensaje que ven las cuentas pendientes se pueden editar desde Administración.</li>
              <li>🔒 El enlace al grupo de WhatsApp solo se muestra a miembros aprobados.</li>
            </ul>
          </div>

          <div>
            <h2 className="mb-2 font-semibold text-gray-900">6 de diciembre de 2026</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>🔍 Filtros colapsables: los filtros de búsqueda ahora se esconden detrás de un botón "Filtros" junto a la barra de búsqueda. La búsqueda siempre está visible; los filtros solo aparecen cuando los pedís. Si hay filtros activos, el botón muestra un número con cuántos hay aplicados.</li>
              <li>💊 Idioma y Ubicación ahora usan botones tipo pastilla en vez de casillas, más fáciles de tocar en el móvil y más claros visualmente.</li>
              <li>🧹 "Limpiar todo" aparece al pie del panel de filtros cuando hay alguno activo, para volver al estado inicial con un clic.</li>
              <li>📍 Ubicación en los perfiles: cada miembro puede agregar su ubicación (ciudad o zona) en su perfil. Se muestra entre paréntesis junto al nombre del dueño en cada libro — por ejemplo, "Ana García (Madrid)" — y se puede filtrar la biblioteca por ubicación.</li>
              <li>💬 Botón de WhatsApp en la página de cada libro disponible: despliega el mensaje ya redactado con el título y el enlace directo al libro, listo para copiar y pegar en el grupo.</li>
            </ul>
          </div>

          <div>
            <h2 className="mb-2 font-semibold text-gray-900">19 de octubre de 2026</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>🗃️ Vista base de datos: nueva página accesible desde la biblioteca con una tabla editable de tus libros (incluyendo archivados). Podés seleccionar varios con casillas y aplicar acciones en lote: marcar para regalar, marcar para vender, fuera de circulación, o volver a poner disponible. También podés editar el título, autor y colección directamente en la fila, y cambiar el estado de cada libro con un desplegable inline.</li>
              <li>☰ Vista compacta: dos botones sobre la cuadrícula de libros permiten cambiar a una vista en lista, donde cada libro aparece como una fila delgada con portada en miniatura, título, autor, dueño y estado. Útil para ver muchos libros de un vistazo. También disponible en "Mis libros".</li>
              <li>❤️ Favoritos: en la esquina de cada libro hay un botón de corazón (🤍/❤️) para marcarlo como favorito sin necesidad de abrirlo. Solo te lo ves tú.</li>
              <li>🔤 El selector de ordenación ahora tiene etiqueta ("Ordenar") como el resto de filtros, y se agregaron dos opciones nuevas: por Autor (A-Z) y por Dueño (A-Z).</li>
            </ul>
          </div>

          <div>
            <h2 className="mb-2 font-semibold text-gray-900">10 de septiembre de 2026</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>📊 Estadísticas ampliadas: la página de Estadísticas ahora también muestra libros por categoría (incluye cuántos son infantiles), los temas/etiquetas más usados, libros por idioma y los libros más prestados.</li>
              <li>🌐 Filtro de idioma "Otros": al buscar, ahora puedes marcar "Otros" para ver libros en un idioma distinto de español, alemán, inglés o portugués.</li>
            </ul>
          </div>

          <div>
            <h2 className="mb-2 font-semibold text-gray-900">13 de julio de 2026</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>🌐 Idiomas: ahora puedes marcar en qué idiomas está un libro (Español, Alemán, Inglés, Portugués) — un libro puede tener varios a la vez. Se puede elegir al añadir o editar un libro, se muestra como etiqueta en cada libro, y se puede filtrar la biblioteca por idioma.</li>
            </ul>
          </div>

          <div>
            <h2 className="mb-2 font-semibold text-gray-900">12 de julio de 2026</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>📚 Mis libros ahora tiene su propia página en el menú, separada de Mi perfil, para no tener que hacer tanto scroll.</li>
              <li>🚫 En la página de un libro, el propietario ahora puede marcarlo como "fuera de circulación" con un botón (por ejemplo, mientras lo está leyendo), y volver a ponerlo disponible cuando quiera.</li>
              <li>✏️ "Completar libros" ahora se llama "Completar datos de libros", para que quede claro que es para rellenar información que falta.</li>
              <li>🏷️ Esa misma página ahora también permite completar la categoría de un libro.</li>
              <li>🖼️ Corregido un error al subir portadas cuyo archivo tenía tildes, ñ o espacios en el nombre (por ejemplo "tiburón.jfif").</li>
            </ul>
          </div>

          <div>
            <h2 className="mb-2 font-semibold text-gray-900">8 de julio de 2026</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>📋 Movimientos (solo administradores): una nueva página muestra todos los préstamos de la biblioteca en un solo lugar, no solo los tuyos.</li>
            </ul>
          </div>

          <div>
            <h2 className="mb-2 font-semibold text-gray-900">5 de julio de 2026</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>🔐 Mejoras de seguridad: reforzamos varios permisos internos de la aplicación.</li>
              <li>✅ Aprobación de nuevos miembros: las cuentas nuevas ahora quedan pendientes de aprobación. Mientras esperan, pueden explorar y buscar en la biblioteca con normalidad, pero necesitan que un administrador las apruebe para poder pedir prestado, comentar, añadir etiquetas o añadir libros.</li>
            </ul>
          </div>

          <div>
            <h2 className="mb-2 font-semibold text-gray-900">2 de julio de 2026</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>🔄 Transferir un libro: si regalas o vendes un libro, ahora puedes transferirle la propiedad a quien lo recibe directamente desde la página del libro (no disponible mientras el libro esté prestado).</li>
              <li>🔒 Eliminar cuenta: ahora también se bloquea si tienes libros de otras personas pedidos prestados, no solo si tú tienes libros prestados a otros.</li>
              <li>💬 Comentarios en los libros: comparte tu opinión o reacción sobre un libro ("a mi hija le encantó", "daba un poco de miedo") en su página de detalle.</li>
              <li>↔️ Navegación anterior/siguiente: en la página de un libro, puedes pasar al siguiente o anterior de la lista que estabas viendo, sin volver a la biblioteca cada vez.</li>
              <li>🏷️ Categorías: los libros ahora tienen una categoría (Infantil, Juvenil, Adultos, Cómic, Poesía, Arte, Aprendizaje de idiomas), visible como etiqueta en cada libro. Puedes filtrar la biblioteca por categoría, y elegirla o cambiarla al añadir o editar un libro.</li>
              <li>🔍 Búsqueda mejorada: ahora la búsqueda también revisa la descripción del libro, no solo título, autor y etiquetas, y tolera pequeños errores de escritura.</li>
              <li>🏷️ Los filtros de "Estado" y "Categoría" ahora tienen su propia etiqueta, para que quede claro qué filtra cada uno.</li>
            </ul>
          </div>

          <div>
            <h2 className="mb-2 font-semibold text-gray-900">1 de julio de 2026</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>➕ Añadir varios libros rápido: el botón "Guardar y añadir otro" guarda el libro y deja el formulario listo para el siguiente escaneo, sin volver a la biblioteca cada vez.</li>
              <li>⚠️ Libros incompletos: los libros sin portada, descripción, edad recomendada o etiquetas se marcan con un aviso, con un filtro "Solo incompletos" y un editor en lote para completarlos varios a la vez. La búsqueda por ISBN también prueba con Open Library si Google Books no tiene portada o descripción.</li>
              <li>🙈 Ocultar mis libros: la biblioteca oculta tus propios libros por defecto, para centrarte en lo que puedes pedir prestado a otros.</li>
              <li>⌨️ Etiquetas más accesibles: ahora puedes navegar las sugerencias de etiquetas con el teclado (flechas o Tab) y confirmar con Enter.</li>
              <li>🛡️ Roles de administrador: los administradores designados pueden editar, archivar, eliminar o marcar como devuelto cualquier libro/préstamo de la biblioteca (por ejemplo, si un miembro está inactivo).</li>
              <li>⭐ Lista de deseos: marca libros de otros miembros que te gustaría pedir prestado más adelante (privado, solo tú lo ves).</li>
              <li>📷 Escanear código de barras: al añadir un libro, puedes escanear su código de barras con la cámara en vez de escribir el ISBN a mano.</li>
              <li>🔒 Eliminar cuenta: puedes eliminar tu cuenta desde tu perfil en cualquier momento. También se añadió un aviso de privacidad en "Acerca de".</li>
              <li>🌐 El texto de la app ahora vive en un diccionario de traducción, preparando el terreno para que en el futuro se pueda usar en otros idiomas.</li>
              <li>🧯 Más estabilidad: un error inesperado ya no deja la pantalla en blanco, ahora muestra un aviso con la opción de recargar la página.</li>
            </ul>
          </div>

          <div>
            <h2 className="mb-2 font-semibold text-gray-900">30 de junio – 1 de julio de 2026</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>🏷️ Etiquetas colaborativas: cualquier miembro puede añadir etiquetas a cualquier libro, no solo el dueño.</li>
              <li>📊 Página de estadísticas de la biblioteca.</li>
              <li>🎁 Marca tus libros como "para regalar" o "en venta", y archívalos cuando ya no estén disponibles (sin perder el historial de préstamos).</li>
              <li>☰ Menú de navegación y botón para volver arriba al hacer scroll.</li>
              <li>🔍 Búsqueda y filtro de libros, con orden por más recientes.</li>
              <li>🎨 Rediseño visual responsive, se ve bien también en el móvil.</li>
            </ul>
          </div>

          <div>
            <h2 className="mb-2 font-semibold text-gray-900">Lanzamiento inicial</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>Inicio de sesión y registro.</li>
              <li>Perfil con tus libros, préstamos e historial.</li>
              <li>Búsqueda de libros por ISBN para rellenar título, autor y portada automáticamente.</li>
              <li>Prestar y devolver libros entre miembros del grupo.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
