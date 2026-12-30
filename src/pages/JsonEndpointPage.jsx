import { useEffect } from 'react';

import projectsData from '../data/projects.json';
import experienceData from '../data/experience.json';
import educationData from '../data/education.json';
import certificationsData from '../data/certifications.json';
import skillsData from '../data/skills.json';
import teamData from '../data/team.json';
import siteConfig from '../data/siteConfig.json';

// Tüm portfolyo verisini tek nesnede topla (kaynak tek nokta).
const PORTFOLIO_DATA = {
  projects: projectsData,
  experience: experienceData,
  team: teamData,
  education: educationData,
  certifications: certificationsData,
  skills: skillsData,
  siteConfig,
};

/**
 * /json uç noktası.
 *
 * Bu bir "sayfa" değil, bir endpoint'tir: erişildiğinde HTML render etmez,
 * gövdesi ham JSON olan bir yanıtı tarayıcıya stream eder. Diske .json
 * dosyası yazılmaz — yanıtın kendisi JSON'dur (Content-Type: application/json).
 *
 * Herkese açıktır: /json/all.json ile aynı veriyi gösterir. Statik bir
 * GitHub Pages sitesi sır saklayamaz; bu yüzden token kontrolü yoktur.
 * src/data/ altına gizli kalması gereken veri koyma.
 */
export default function JsonEndpointPage() {
  useEffect(() => {
    const payload = JSON.stringify(PORTFOLIO_DATA, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio.json'; // yine de indirmek istersen
    // Doğrudan gövdeyi JSON olarak göster.
    document.open();
    document.write('<!doctype html><meta charset="utf-8"><title>portfolio.json</title><pre></pre>');
    document.close();
    // textContent, not markup: data such as "<br/>" must stay text so the page is valid JSON.
    document.querySelector('pre').textContent = payload;
    URL.revokeObjectURL(url);
  }, []);

  return null;
}
