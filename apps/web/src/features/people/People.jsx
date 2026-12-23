import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { Compass, UserPlus } from 'lucide-react';
import { useLoad } from '../../shared/useLoad.js';
import { areaChoices, personGender } from '../../shared/labels.js';
import Page from '../../shared/Page.jsx';
import Panel from '../../shared/Panel.jsx';
import Row from '../../shared/Row.jsx';
import CardGrid from '../../shared/CardGrid.jsx';
import ErrorNote from '../../shared/ErrorNote.jsx';
import FilterBar from '../../shared/FilterBar.jsx';
import SectionTabs from '../../shared/SectionTabs.jsx';
import { filterPeople } from './filterPeople.js';
import PersonCard from './PersonCard.jsx';

const empty = { words: '', wants: '', area: '', gender: '', budget: '' };
const fields = [
    ['wants', 'I am looking for', [['', 'A roommate or a tenant'], ['roommate', 'A roommate'], ['tenant', 'A tenant']]],
    ['area', 'Area', areaChoices],
    ['gender', 'Gender', [['', 'Anyone'], ...Object.entries(personGender)]],
    ['budget', 'Can pay', [['', 'Any budget'], ...['200', '250', '300', '400', '500'].map((v) => [v, 'RM ' + v + ' or more'])]],
];

export default function People() {
    const { data, error } = useLoad('/people');
    const [filters, setFilters] = useState(empty);
    const found = filterPeople(data || [], filters);
    const post = (
        <Button component={RouterLink} to="/post/me" variant="contained" size="large" startIcon={<UserPlus size={17} />} sx={{ whiteSpace: 'nowrap' }}>
            Post about yourself
        </Button>
    );
    return (
        <Page>
            <SectionTabs value="people" />
            <Panel>
                <Row>
                    <div>
                        <Typography variant="h1">Find your people</Typography>
                        <Typography color="text.secondary" sx={{ mt: 1 }}>
                            These people want to be a roommate, who shares a home with you, or a
                            tenant, who rents your room. Open a post and tell them what you want.
                        </Typography>
                    </div>
                    <div>{post}</div>
                </Row>
            </Panel>
            <FilterBar placeholder="Try tidy, student or cooks" filters={filters} onChange={setFilters} fields={fields} />
            <ErrorNote error={error} />
            {!data && !error && <Typography color="text.secondary">Loading people…</Typography>}
            <CardGrid>
                {found.map((person) => (
                    <PersonCard key={person.id} person={person} />
                ))}
            </CardGrid>
            {data && !found.length && (
                <Panel>
                    <Compass />
                    <Typography variant="h3">{data.length ? 'Nobody fits your search' : 'No posts yet'}</Typography>
                    <div>
                        {data.length ? (
                            <Button variant="outlined" color="secondary" onClick={() => setFilters(empty)}>
                                Clear search
                            </Button>
                        ) : (
                            post
                        )}
                    </div>
                </Panel>
            )}
        </Page>
    );
}
