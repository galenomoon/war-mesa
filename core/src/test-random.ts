export function createDiceRandom(faces: number[]) {
  let index = 0
  return () => {
    const face = faces[index % faces.length]
    index++
    return (face - 1) / 6 + 0.01
  }
}
