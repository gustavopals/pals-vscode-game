import { describe, expect, it } from 'vitest';

import { compareNewsVersions, latestPublishedNews, NEWS_ENTRIES, newsForVersion } from './entries';

describe('crônicas das versões', () => {
  it('traz uma entrada por versão, em ordem decrescente, com data válida', () => {
    expect(NEWS_ENTRIES.map((entry) => entry.version)).toEqual([
      '0.8.0',
      '0.7.5',
      '0.7.4',
      '0.7.3',
      '0.7.2',
      '0.7.1',
      '0.7.0',
      '0.6.2',
      '0.6.1',
      '0.6.0',
      '0.5.0',
      '0.4.0',
      '0.3.0',
      '0.2.0',
      '0.1.0',
    ]);
    expect(new Set(NEWS_ENTRIES.map((entry) => entry.version)).size).toBe(NEWS_ENTRIES.length);
    for (const entry of NEWS_ENTRIES) {
      expect(new Date(`${entry.date}T12:00:00Z`).toISOString().slice(0, 10)).toBe(entry.date);
      expect(entry.changes.length).toBeGreaterThan(0);
      // Só os metadados têm números. A crônica não congela custo, taxa, prazo ou porcentagem.
      expect([entry.title, entry.introduction, ...entry.changes].join(' ')).not.toMatch(/\d|%/);
    }
  });

  it('publica A primeira noite, As quatro janelas, A casa arrumada, A Academia, Os vizinhos, Os anos têm nome, O Sino Submerso, O rosto da guerra, O feudo guardado, Histórias que voltam e mantém as anteriores no histórico', () => {
    expect(NEWS_ENTRIES[0]).toMatchObject({
      version: '0.8.0',
      title: 'A primeira noite',
      date: '2026-12-23',
      status: 'published',
    });
    expect(latestPublishedNews('0.8.0')?.version).toBe('0.8.0');
    expect(NEWS_ENTRIES[1]).toMatchObject({
      version: '0.7.5',
      title: 'As quatro janelas',
      date: '2026-12-23',
      status: 'published',
    });
    expect(latestPublishedNews('0.7.5')?.version).toBe('0.7.5');
    expect(NEWS_ENTRIES[2]).toMatchObject({
      version: '0.7.4',
      title: 'A casa arrumada',
      date: '2026-12-23',
      status: 'published',
    });
    expect(latestPublishedNews('0.7.4')?.version).toBe('0.7.4');
    expect(NEWS_ENTRIES[3]).toMatchObject({
      version: '0.7.3',
      title: 'A Academia',
      date: '2026-12-23',
      status: 'published',
    });
    expect(latestPublishedNews('0.7.3')?.version).toBe('0.7.3');
    expect(NEWS_ENTRIES[4]).toMatchObject({
      version: '0.7.2',
      title: 'Os vizinhos',
      date: '2026-12-23',
      status: 'published',
    });
    expect(latestPublishedNews('0.7.2')?.version).toBe('0.7.2');
    expect(NEWS_ENTRIES[5]).toMatchObject({
      version: '0.7.1',
      title: 'Os anos têm nome',
      date: '2026-12-22',
      status: 'published',
    });
    expect(latestPublishedNews('0.7.1')?.version).toBe('0.7.1');
    expect(NEWS_ENTRIES[6]).toMatchObject({
      version: '0.7.0',
      title: 'O Sino Submerso',
      date: '2026-12-22',
      status: 'published',
    });
    expect(latestPublishedNews('0.7.0')?.version).toBe('0.7.0');
    expect(NEWS_ENTRIES[7]).toMatchObject({
      version: '0.6.2',
      title: 'O rosto da guerra',
      date: '2026-12-22',
      status: 'published',
    });
    expect(latestPublishedNews('0.6.2')?.version).toBe('0.6.2');
    expect(NEWS_ENTRIES[8]).toMatchObject({
      version: '0.6.1',
      title: 'O feudo guardado',
      date: '2026-12-22',
      status: 'published',
    });
    expect(latestPublishedNews('0.6.1')?.version).toBe('0.6.1');
    expect(NEWS_ENTRIES[9]).toMatchObject({
      version: '0.6.0',
      title: 'Histórias que voltam',
      date: '2026-12-22',
      status: 'published',
    });
    expect(latestPublishedNews('0.6.0')?.version).toBe('0.6.0');
    expect(latestPublishedNews('0.5.0')).toMatchObject({
      version: '0.5.0',
      date: '2026-12-14',
      status: 'published',
    });
    expect(latestPublishedNews('0.4.0')).toMatchObject({
      version: '0.4.0',
      date: '2026-11-17',
      status: 'published',
    });
    expect(latestPublishedNews('0.3.0')?.version).toBe('0.3.0');
    expect(latestPublishedNews('0.2.1')?.version).toBe('0.2.0');
  });

  it.each([null, '', 'desconhecida', '0.4.0-rc.1', '0.0.0'])(
    'não acende selo sem publicação confirmada (%s)',
    (version) => {
      expect(latestPublishedNews(version)).toBeNull();
    },
  );

  it('usa a ordem numérica das versões e admite metadados do build', () => {
    expect(compareNewsVersions('0.10.0', '0.3.0')).toBeGreaterThan(0);
    expect(compareNewsVersions('0.3.0+reino', '0.3.0')).toBe(0);
    expect(compareNewsVersions('inválida', '0.3.0')).toBeNull();
    expect(latestPublishedNews('1.0.0')?.version).toBe('0.8.0');
  });

  it('filtra pela versão do reino e mantém o histórico offline', () => {
    // Um servidor que ainda não subiu não anuncia a versão seguinte.
    expect(newsForVersion('0.5.0')[0]?.version).toBe('0.5.0');
    expect(newsForVersion('0.2.0').map((entry) => entry.version)).toEqual(['0.2.0', '0.1.0']);
    expect(newsForVersion(null)).toEqual(NEWS_ENTRIES);
  });
});
