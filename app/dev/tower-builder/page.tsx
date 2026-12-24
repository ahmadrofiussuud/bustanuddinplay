'use client';

import { TowerBuilderGame } from '../../../components/tower-builder/TowerBuilderGame';

export default function TowerBuilderDevPreview() {
  return <TowerBuilderGame grade={4} chapter={1} difficulty="Mudah" duration={10} onBack={() => undefined} onFinish={() => undefined} />;
}
