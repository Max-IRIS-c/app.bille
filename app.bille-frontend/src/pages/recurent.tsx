import React, { FunctionComponent, useEffect, useState } from 'react';
import './css/recurent.css';
import SetRequests from '../services/setters';

type Holidays = {
    startDate: string,
    endDate: string
}

const nthOptions = [
    { value: 1, label: "1er" },
    { value: 2, label: "2e" },
    { value: 3, label: "3e" },
    { value: 4, label: "4e" },
    { value: -1, label: "Dernier" },
];

const weekdayOptions = [
    { value: 1, label: "Lundi" },
    { value: 2, label: "Mardi" },
    { value: 3, label: "Mercredi" },
    { value: 4, label: "Jeudi" },
    { value: 5, label: "Vendredi" },
    { value: 6, label: "Samedi" },
    { value: 0, label: "Dimanche" },
];

const Recurent: FunctionComponent = () => {
    // -------------------- gestion de l'année demandée ---------------------------------------------
    const [yearToPlanif, setYearToPlanif] = useState<number>((new Date().getFullYear()) + 1)
    const handleChangeYear = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newYearSpecified = parseInt(e.target.value)
        if (newYearSpecified >= new Date().getFullYear()) setYearToPlanif(newYearSpecified)
    }
    useEffect(() => {
        setHolidays({ startDate: `${yearToPlanif}-01-01`, endDate: `${yearToPlanif}-01-02` })
    }, [yearToPlanif])
    // -------------------- gestion des période de fermeture/vacances--------------------------------
    const [holidays, setHolidays] = useState<Holidays>({ startDate: `${yearToPlanif}-01-01`, endDate: `${yearToPlanif}-01-02` })
    const handleChangeHolidays = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target
        setHolidays((prevHoliday) => ({
            ...prevHoliday,
            [name]: value
        }))
    }
    const [nth, setNth] = useState(1);
    const [weekday, setWeekday] = useState(1);
    const [message, setMessage] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const dataToRecord : any = {
            year: yearToPlanif,
            nth,
            weekday
        }
        window.alert("L'opération peut prendre un certain temps, ne bouges pas tu seras averti quand c'est bon!")
        const submitData: boolean = await SetRequests.updateRecurentDate(dataToRecord)
        const msg: string = submitData ? "La planification a bien été enregistrée" : "Oups, il y a eu un problème"
        window.alert(msg)
    };


    return (
        <form onSubmit={handleSubmit}>

            <h2 id="recurent-title">Définir une récurrence mensuelle</h2>

            <h6>Année à planifier</h6>
            <div id="yearInput">
                <input type="number" value={yearToPlanif} onChange={handleChangeYear} />
            </div>

            <h6>N-ième jour du mois</h6>
            <label className="recurent-label"></label>
            <div className="z-depth-4">
                <select
                    className="browser-default recurent-select"
                    value={nth}
                    onChange={(e) => setNth(parseInt(e.target.value))}
                >
                    {nthOptions.map((o) => (
                        <option key={o.value} value={o.value}>
                            {o.label}
                        </option>
                    ))}
                </select>
            </div>

            <h6>Jour</h6>
            <div className="z-depth-4">
                <select
                    className="browser-default recurent-select"
                    value={weekday}
                    onChange={(e) => setWeekday(parseInt(e.target.value))}
                >
                    {weekdayOptions.map((o) => (
                        <option key={o.value} value={o.value}>
                            {o.label}
                        </option>
                    ))}
                </select>
            </div>

            <h6>
                Chaque <strong>{nthOptions.find(o => o.value === nth)?.label}</strong>{" "}
                <strong>{weekdayOptions.find(o => o.value === weekday)?.label}</strong> du mois
            </h6>

            <button id="submitBt" className="btn waves-effect" type="submit" name="action" >Submit
                <i className="material-icons right">send</i>
            </button>

            {message && <p id="recurent-success">{message}</p>}
        </form>
    );
};

export default Recurent;