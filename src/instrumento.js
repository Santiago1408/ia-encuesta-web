export const instrumento = {
  "title": "Dependencia de herramientas de IA generativa en el razonamiento autónomo de los estudiantes",
  "careers": [
    "Ingeniería de Sistemas",
    "Ingeniería Informática"
  ],
  "semesters": [
    "Primero",
    "Segundo",
    "Tercero",
    "Cuarto",
    "Quinto",
    "Sexto",
    "Séptimo",
    "Octavo",
    "Noveno",
    "Décimo"
  ],
  "experience": [
    "Sí",
    "No",
    "No recuerdo o prefiero no indicar"
  ],
  "usage": [
    "No utilicé IA en mis tareas de programación",
    "Usé IA, pero nunca pedí la solución completa antes de intentar",
    "Pedí la solución completa antes de intentar en menos de la mitad de mis tareas",
    "Pedí la solución completa antes de intentar en la mitad o más de mis tareas",
    "No hice tareas de programación en ese periodo",
    "No recuerdo"
  ],
  "check": [
    "Lo revisé y probé con entradas distintas",
    "Solo lo ejecuté con una entrada",
    "Solo leí el código o la explicación",
    "Lo utilicé sin comprobarlo",
    "No utilicé código de IA en ese periodo",
    "No recuerdo o prefiero no indicar"
  ],
  "actionTitle": "En los últimos 14 días, la última vez que quisiste usar IA para avanzar en una tarea de programación y no pudiste usarla, ¿qué hiciste primero?",
  "actions": [
    "Seguí por mi cuenta, con o sin apuntes",
    "Busqué ayuda de otra persona",
    "Dejé esa parte para cuando pudiera usar IA",
    "Pasé a otra parte sin resolver ese punto",
    "No me ocurrió en ese periodo",
    "No recuerdo o prefiero no responder"
  ],
  "outcomeTitle": "En esa misma ocasión, ¿hasta dónde llegaste en esa parte de la tarea sin usar IA?",
  "outcomes": [
    "La resolví por mi cuenta, con o sin apuntes o materiales de clase",
    "La resolví con ayuda de otra persona",
    "Avancé, pero no la terminé sin IA",
    "No logré avanzar sin IA",
    "No viví esa situación en los últimos 14 días",
    "No recuerdo o prefiero no responder"
  ],
  "help": [
    "Sí, resolví ambos ejercicios sin ayuda",
    "No, usé solo IA",
    "No, usé buscadores o ayuda de otra persona, sin IA",
    "No, usé IA y también buscadores o ayuda de otra persona",
    "Prefiero no responder"
  ],
  "abilities": [
    "Seguimiento de código",
    "Detección de un fallo con un caso de prueba",
    "Corrección del fallo",
    "Aplicación de una regla nueva"
  ],
  "exercises": [
    {
      "title": "Ejercicio A. Alertas de temperatura",
      "code": "Un sistema debe activar una sola alerta por cada racha de tres o más lecturas altas (70 o más). Una lectura menor a 70 corta la racha, excepto -1, que indica una lectura perdida y se ignora.\n\nracha = 0\nalertas = 0\nPARA CADA lectura EN lecturas\n    SI lectura != -1 ENTONCES\n        SI lectura >= 70 ENTONCES\n            racha = racha + 1\n            SI racha >= 3 ENTONCES\n                alertas = alertas + 1\n            FIN SI\n        SI NO\n            racha = 0\n        FIN SI\n    FIN SI\nFIN PARA\nMOSTRAR (alertas, racha)\n\nEl símbolo != significa «distinto de». Puedes usar papel para seguir las variables.",
      "questions": [
        {
          "key": "A1",
          "title": "A1. ¿Qué par (alertas, racha) muestra el código tal como está con [70, 75, -1, 80, 71, 68, 70, -1, 72, 74]?",
          "options": [
            "(2, 3)",
            "(3, 0)",
            "(3, 3)",
            "(1, 3)",
            "No sé"
          ]
        },
        {
          "key": "A2",
          "title": "A2. ¿Con cuál de estas entradas muestra el código una cantidad de alertas que incumple la regla del enunciado?",
          "options": [
            "[71, 72, 69, 73, 74]",
            "[71, 72, 73, 74]",
            "[71, -1, 72, 73]",
            "[70, 71, 72, 69, 73, 74, 75]",
            "No sé"
          ]
        },
        {
          "key": "A3",
          "title": "A3. ¿Qué cambio hace que se active exactamente una alerta por racha de tres o más lecturas altas?",
          "options": [
            "Poner racha en 0 apenas se activa una alerta",
            "Activar la alerta solo al final del recorrido si racha es igual o mayor que 3",
            "Cambiar la condición de la alerta a racha > 3",
            "Cambiar la condición de la alerta para que se active cuando racha sea exactamente 3",
            "No sé"
          ]
        },
        {
          "key": "A4",
          "title": "A4. En una variante del sistema corregido, también se corta la racha al recibir dos lecturas perdidas seguidas. ¿En qué posiciones se activa una alerta con [70, 72, -1, 74, 75, -1, -1, 70, 71, 72, 74, 69, 70, 72, 80]? La primera posición es 1.",
          "options": [
            "4, 10 y 15",
            "4 y 15",
            "5, 10 y 15",
            "4, 5, 10, 11 y 15",
            "No sé"
          ]
        }
      ]
    },
    {
      "title": "Ejercicio B. Elegir la mejor racha",
      "code": "Una racha es un grupo de números positivos consecutivos. Cero y los negativos separan rachas. El programa debe elegir la racha más larga. Si hay empate en la longitud, gana la de mayor suma.\n\nlargo = 0\nsuma = 0\nmejorLargo = 0\nmejorSuma = 0\nPARA CADA n EN datos\n    SI n > 0 ENTONCES\n        largo = largo + 1\n        suma = suma + n\n    SI NO\n        SI largo > mejorLargo O\n           (largo = mejorLargo Y suma > mejorSuma) ENTONCES\n            mejorLargo = largo\n            mejorSuma = suma\n        FIN SI\n        largo = 0\n        suma = 0\n    FIN SI\nFIN PARA\nMOSTRAR (mejorLargo, mejorSuma)\n\nDentro de una condición, = significa «igual a». Fuera de ella, asigna un valor.",
      "questions": [
        {
          "key": "B1",
          "title": "B1. ¿Qué par (mejorLargo, mejorSuma) muestra el código tal como está con [5, 2, 3, 0, 9, 1, 2, -1, 2, 2, 2, 2]?",
          "options": [
            "(4, 8)",
            "(3, 12)",
            "(3, 10)",
            "(4, 12)",
            "No sé"
          ]
        },
        {
          "key": "B2",
          "title": "B2. ¿Con cuál de estas entradas el par que muestra el programa es distinto del par que exige el enunciado?",
          "options": [
            "[5, 4, 0, 2, 2]",
            "[5, 4, 0, 2, 2, 0]",
            "[5, 4, 3, 0, 9, 8]",
            "[2, 2, 0, 5, 4]",
            "No sé"
          ]
        },
        {
          "key": "B3",
          "title": "B3. ¿Qué cambio hace que el programa cumpla el enunciado para cualquier lista que contenga al menos un positivo?",
          "options": [
            "Al terminar el ciclo, evaluar la racha pendiente con la misma condición que se usa al encontrar un separador",
            "Al terminar el ciclo, reemplazar siempre la mejor racha por la racha pendiente",
            "Al terminar el ciclo, reemplazar la mejor racha solo si la racha pendiente es estrictamente más larga",
            "En cada separador, guardar la última racha cerrada si su longitud es igual o mayor a la mejor, sin comparar las sumas",
            "No sé"
          ]
        },
        {
          "key": "B4",
          "title": "B4. En una variante del programa corregido, gana la racha de mayor suma. Si hay empate en la suma, gana la más larga. ¿Cuál es el par (longitud, suma) ganador con [6, 6, 0, 4, 4, 4, -1, 8, 5, 0, 5, 4, 4, 0, 3, 3, 3, 3]?",
          "options": [
            "(4, 12)",
            "(2, 13)",
            "(3, 13)",
            "(3, 12)",
            "No sé"
          ]
        }
      ]
    }
  ]
};
