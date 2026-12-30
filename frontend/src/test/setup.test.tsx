import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'

function TestComponent() {
  return <h1>Frontend Deno funcionando!</h1>
}

describe('Configuração do frontend', () => {
  it('deve renderizar um componente React corretamente', () => {
    render(<TestComponent />)

    expect(
      screen.getByRole('heading', {
        name: 'Frontend Deno funcionando!',
      }),
    ).toBeInTheDocument()
  })
})
