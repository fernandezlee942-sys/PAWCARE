import { JENIS_HEWAN, tanggalLokal } from '../logic/utils.js';

const INPUT = 'search-input w-full px-4 py-2.5 rounded-2xl select-text aria-invalid:border-(--brand-strong)!';

function Kolom({ id, label, error, children }) {
    return (
        <div className="field">
            <label htmlFor={id} className="field-label">{label}</label>
            {children}
            <p className="pesan-error min-h-5 text-sm text-brand-strong">{error || ''}</p>
        </div>
    );
}

function PetFields({ value, onChange, errors = {}, prefix = 'np' }) {
    const set = (k) => (e) => onChange({ ...value, [k]: e.target.value }, k);
    const bad = (k) => (errors[k] ? 'true' : undefined);
    return (
        <div id={prefix + '-box'}>
            <Kolom id={prefix + '-nama'} label="Nama hewan" error={errors.nama_hewan}>
                <input id={prefix + '-nama'} type="text" className={INPUT} value={value.nama_hewan}
                    aria-invalid={bad('nama_hewan')} onChange={set('nama_hewan')} />
            </Kolom>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                <Kolom id={prefix + '-jenis'} label="Jenis hewan" error={errors.jenis_hewan}>
                    <select id={prefix + '-jenis'} className={INPUT} value={value.jenis_hewan}
                        aria-invalid={bad('jenis_hewan')} onChange={set('jenis_hewan')}>
                        <option value="">-- Pilih --</option>
                        {JENIS_HEWAN.map((j) => <option key={j} value={j}>{j}</option>)}
                    </select>
                </Kolom>
                <Kolom id={prefix + '-ras'} label="Ras">
                    <input id={prefix + '-ras'} type="text" className={INPUT} value={value.ras} onChange={set('ras')} />
                </Kolom>
                <Kolom id={prefix + '-kelamin'} label="Jenis kelamin">
                    <select id={prefix + '-kelamin'} className={INPUT} value={value.jenis_kelamin} onChange={set('jenis_kelamin')}>
                        <option value="">-- Pilih --</option>
                        <option value="Jantan">Jantan</option>
                        <option value="Betina">Betina</option>
                    </select>
                </Kolom>
                <Kolom id={prefix + '-lahir'} label="Tanggal lahir">
                    <input id={prefix + '-lahir'} type="date" max={tanggalLokal()} className={INPUT}
                        value={value.tanggal_lahir} onChange={set('tanggal_lahir')} />
                </Kolom>
                <Kolom id={prefix + '-berat'} label="Berat (kg)" error={errors.berat_kg}>
                    <input id={prefix + '-berat'} type="number" step="0.01" min="0" max="999.99" className={INPUT}
                        value={value.berat_kg} onChange={set('berat_kg')} />
                </Kolom>
                <Kolom id={prefix + '-alergi'} label="Alergi">
                    <input id={prefix + '-alergi'} type="text" className={INPUT} value={value.alergi} onChange={set('alergi')} />
                </Kolom>
            </div>
            <Kolom id={prefix + '-catatan'} label="Catatan khusus">
                <textarea id={prefix + '-catatan'} rows="2" className={INPUT} value={value.catatan_khusus}
                    onChange={set('catatan_khusus')}></textarea>
            </Kolom>
        </div>
    );
}

export default PetFields;