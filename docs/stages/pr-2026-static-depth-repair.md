# Reparación de entrega estática tras versión205

La comprobaciónHTTP de205 detectó500 en elJavaScript común, mientrasHTML y otros35 recursos respondían. Se restauró inmediatamente la204 verificada (deploymentappgdep_6b1803777f188191b0827927e0d540d0, succeeded). No hubo migraciones ni eliminación de datos. No se certificaHTTP205 como aprobado.

Causa: el empaquetador agregaba diferencias de revisionesJavaScript sin limitar profundidad; el servidor rechaza cadenas por encima de32 para impedir recursión inválida. El lector local del artefacto no imponía ese mismo límite, por lo que la igualdad local de bytes no detectó el fallo de entrega.

Corrección: materializar sin pérdida las revisiones necesarias en contenido gzip completo al superar8 capas; comprobar la huellaSHA256 de cada recurso materializado y exigir todas las cadenas dentro del límite de publicación. Se conserva el límite de seguridad del servidor, los bytes deJavaScript de205, las rutas históricas, los módulos ajenos, la autenticación, el registroPWA canónico, push y actualización manual segura. El empaquetador contributivo incorpora la misma comprobación para las siguientes entregas.

Esta entrega cambia solo la representación de contenido estático,HTML/SW de actualización y herramientas de construcción. Las nuevas excepciones de la siguiente fase siguen sin publicar. No se compila la fuente de trabajo en esta reparación: se parte exclusivamente del artefacto205 comprometido.

Se conserva el contador del bloque de excepciones:78 pruebas de código, paquete original,3 escenarios obligatorios,4 empaquetados, una comprobaciónHTTP fallida,2 verificaciones de fuentes,2 diagnósticosHTTP y2 diagnósticos de profundidad (el primero usóincorrectamente.find sobreSet y se corrigió), más un primer empaquetado de reparación rechazado localmente por comparar una clave histórica con suhash (no todas las claves antiguas eran hashes del cuerpo), el paquete reparado,3 comprobaciones obligatorias y1HTTP final:99/100 conservadoramente. No se reinicia el contador ni se ejecuta suite general/CI. Los escenarios de cálculo no se repiten porque se comprueba igualdad exacta de todos los módulosJavaScript.

Diagnóstico confirmado:JavaScript común con33 capas y límite de ejecución32. Paquete reparado:pr-2026-static-depth-repair-eea10c0614e6,26,531,364bytes, cuatro revisiones materializadas y profundidad máxima8. Se conservan todas las fábricasJavaScript ajenas (ninguna modificada) y los aliasPWA.

Entrega206 confirmada: deploymentappgdep_6b1805267ab48191b37f1af1c962d5df succeeded; App4b5084b, Site43fcbbed69a590c9250280ac30efb324eef5bfe2. Aprobaron las3 comprobaciones obligatorias y los36 recursosHTTP, incluido elJavaScript común. La206 restablece las funciones de205 con sus mismos bytes y elimina el500. Conteo final conservador99/100.
