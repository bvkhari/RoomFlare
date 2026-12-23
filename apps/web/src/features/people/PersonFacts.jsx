import React from 'react';
import { CalendarDays, MapPin, Users, Wallet } from 'lucide-react';
import { areaLabel, genderLabels, showDate } from '../../shared/labels.js';
import Fact from '../../shared/Fact.jsx';

export default function PersonFacts({ person, small }) {
    const size = small ? 14 : 18;
    return (
        <>
            <Fact small={small} icon={<Wallet size={size} />}>
                Up to RM {person.max_rent} a month
            </Fact>
            <Fact small={small} icon={<MapPin size={size} />}>
                {areaLabel(person.area)}
            </Fact>
            <Fact small={small} icon={<CalendarDays size={size} />}>
                Moving in {showDate(person.move_in)}
            </Fact>
            <Fact small={small} icon={<Users size={size} />}>
                Wants to live with: {genderLabels[person.housemates].toLowerCase()}
            </Fact>
        </>
    );
}
