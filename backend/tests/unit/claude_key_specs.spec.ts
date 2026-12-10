import { test } from '@japa/runner'
import { keySpecsToRecord } from '#adapters/llm/claude_llm_client'

/**
 * La salida estructurada de Claude no admite objetos abiertos, así que el modelo devuelve las
 * especificaciones como pares y el adaptador las convierte en el objeto que espera el puerto.
 */
test.group('Adaptador de Claude: conversión de keySpecs', () => {
  test('convierte los pares nombre–valor en un objeto y conserva el resto del borrador', ({
    assert,
  }) => {
    const draft = {
      asin: 'B08BRCT4JH',
      summary: 'Soporte de aluminio estable',
      keySpecs: [
        { name: 'Material', value: 'Aluminio' },
        { name: 'Peso', value: '0,9 kg' },
      ],
    }

    assert.deepEqual(keySpecsToRecord(draft), {
      asin: 'B08BRCT4JH',
      summary: 'Soporte de aluminio estable',
      keySpecs: { Material: 'Aluminio', Peso: '0,9 kg' },
    })
  })

  test('ignora los pares sin nombre', ({ assert }) => {
    const draft = {
      keySpecs: [{ name: 'Material', value: 'Aluminio' }, { value: 'sin nombre' }, null],
    }

    assert.deepEqual(keySpecsToRecord(draft), { keySpecs: { Material: 'Aluminio' } })
  })

  test('trata "__proto__" como un nombre más, sin cambiar el prototipo del objeto', ({
    assert,
  }) => {
    const draft = { keySpecs: [{ name: '__proto__', value: { contaminado: true } }] }

    const { keySpecs } = keySpecsToRecord(draft) as { keySpecs: Record<string, unknown> }

    assert.strictEqual(Object.getPrototypeOf(keySpecs), Object.prototype)
    assert.isUndefined((keySpecs as { contaminado?: boolean }).contaminado)
    assert.deepEqual(Object.keys(keySpecs), ['__proto__'])
  })

  test('deja intacto lo que no trae keySpecs como lista, para que lo rechace el validador', ({
    assert,
  }) => {
    const yaObjeto = { keySpecs: { Material: 'Aluminio' } }

    assert.strictEqual(keySpecsToRecord(yaObjeto), yaObjeto)
    assert.equal(keySpecsToRecord('no es un borrador'), 'no es un borrador')
    assert.isNull(keySpecsToRecord(null))
  })
})
