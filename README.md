# AppTareas

AppTareas es una aplicación web sencilla para organizar tareas. Permite mantener una lista general y, además, planificar tareas para días concretos desde un calendario semanal. Los datos se guardan en el navegador mediante `localStorage`, por lo que permanecen disponibles al volver a abrir la aplicación en el mismo navegador.

## Funcionalidades

- Identifica al usuario mediante el parámetro `usuario` de la URL. Si no se indica, utiliza el nombre `invitado`.
- Permite añadir, editar y eliminar tareas de la lista global.
- Permite navegar entre semanas y seleccionar un día en el calendario.
- Permite añadir, editar y eliminar tareas asociadas al día seleccionado.
- La edición se realiza en la propia lista con un área de texto, y ofrece opciones para guardar o cancelar.
- Guarda los datos por usuario y mantiene separadas las tareas globales de las tareas diarias.

## Organización de los archivos

- `index.html`: página de entrada de la aplicación.
- `contenido/principal.html`: página principal con el formulario, el calendario y las listas.
- `css/Estilos.css`: estilos de la aplicación y adaptación a distintos tamaños de pantalla.
- `js/funcionalidad.js`: lógica de usuario, tareas, calendario y almacenamiento local.

## Cómo utilizarla

Abre `index.html` en un navegador y accede a la página principal. Escribe una tarea en el formulario general para incorporarla a la lista global. En el calendario, selecciona el día deseado y usa el área de texto para crear una tarea diaria. Los botones de cada tarea permiten editarla o eliminarla.

Para probar otros tamaños de pantalla, abre las herramientas de desarrollo del navegador y activa la emulación de dispositivos.

## Almacenamiento

Los datos se guardan en `localStorage` del navegador. La lista global utiliza una clave por usuario con el formato `tareas_<usuario>`. Las tareas diarias utilizan `tareasDia_<usuario>` y se agrupan por fecha. Al borrar los datos del sitio o cambiar de navegador, las tareas guardadas en ese almacenamiento no estarán disponibles.
