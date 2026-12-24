import React from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { ArrowLeft } from 'lucide-react';
import { useLoad } from '../../shared/useLoad.js';
import Page from '../../shared/Page.jsx';
import Panel from '../../shared/Panel.jsx';
import Chips from '../../shared/Chips.jsx';
import { signInLink } from '../../shared/SignInFirst.jsx';
import ReportPost from '../safety/ReportPost.jsx';
import AdminTools from '../admin/AdminTools.jsx';
import { currentUser } from '../accounts/session.js';
import PersonFacts from './PersonFacts.jsx';
import PersonHeading from './PersonHeading.jsx';
import WantButtons from './WantButtons.jsx';

export default function PersonDetails() {
    const { id } = useParams();
    const { data: person, error } = useLoad('/people/' + id);
    const user = currentUser();
    const back = (
        <Button component={RouterLink} to="/people" color="secondary" startIcon={<ArrowLeft size={16} />}>
            All people
        </Button>
    );
    if (!person)
        return (
            <Page>
                {back}
                <Typography sx={{ mt: 2 }}>{error || 'Loading post…'}</Typography>
            </Page>
        );
    const mine = user?.id === person.owner_id;
    const visitor = user?.role === 'member' && !mine;
    return (
        <Page>
            {back}
            <Panel sx={{ maxWidth: 760, mx: 'auto' }}>
                <PersonHeading large person={person} />
                <Typography sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{person.intro}</Typography>
                <PersonFacts person={person} />
                {person.habits.length > 0 && <Chips items={person.habits} />}
                {!user && (
                    <Button component={RouterLink} to={signInLink('/people/' + person.id)} variant="contained" size="large">
                        Sign in to contact {person.name}
                    </Button>
                )}
                {visitor && <WantButtons person={person} />}
                {user?.role === 'admin' && (
                    <AdminTools post={{ personId: person.id }} ownerId={person.owner_id} ownerName={person.name} back="/people" />
                )}
                {mine && (
                    <Button component={RouterLink} to="/post/me" variant="outlined" color="secondary">
                        This is your post. Edit it.
                    </Button>
                )}
                {visitor && (
                    <div>
                        <ReportPost post={{ personId: person.id }} />
                    </div>
                )}
            </Panel>
        </Page>
    );
}
