"use client";

import { Button, Card, CardContent, List, ListItem, Stack, TextField } from '@mui/material';
import { useBeers, useEvent, useEventParticipants, useUsers } from "@/app/hooks/hooks";
import { useParams, usePathname } from 'next/navigation';
import { Alert } from '@/app/components/ui/alert';
import { Check } from '@mui/icons-material';
import { Post } from '@/app/util/RequestHelper';
import { toast } from 'sonner';
import DayIcon from '@/components/DayIcon';
import React from 'react';

export default function EventIdPage() {
  
  const pathname = usePathname();
  const { year } = useParams<{ year: string }>();
  //const year = parseInt(pathname.split('/').pop() as string);

  const { event, eventError, eventLoading } = useEvent({ year });
  const { participants, participantsError, participantsLoading } = useEventParticipants(event);
  const { beers, beersError, beersLoading } = useBeers();
  const { users, usersError, usersLoading } = useUsers();

  const assignBeerToParticipant = async (e: React.MouseEvent) => {
    e.preventDefault();
    const beerId = (document.querySelector('#beerId') as HTMLInputElement)?.value;
    const participantId = (document.querySelector('#participantId') as HTMLInputElement)?.value;
    await Post(`/api/events/${year}/fix`,{
      beerId,
      participantId
    });
    toast.info( "Assigned Beer");
  };

  const createParticipants = async ( e: React.MouseEvent) => {

    await Post(`/api/events/${year}/make-participants`, {
      beers: beers?.filter( _ => _.year.toString() === year).map( _ => _._id),
      eventId: event?._id
    });

    toast.info( "Participants Assigned" );
  };

  return (
    <Card className='w-full h-fit'>
      <CardContent>
      {event && <h1 className='self-center text-2xl'>{event.name} <small>{event?._id?.toString()}</small></h1> }

      <Alert level='info'>
        <TextField 
          id="beerId"
          name="beerId"
          required={true} 
          type="text"
          label="Beer ID"
          ></TextField>
          <TextField 
          id="participantId"
          name="participantId"
          required={true} 
          type="text"
          label="Participant ID"
          ></TextField>
             <Button
                  className="bg-blue-600 mx-1"
                  variant="contained"
                  type="button"
                  color="primary"
                  onClick={ assignBeerToParticipant }
                >
                  <Check /> Assign
                </Button>
      </Alert>

      <Alert level='warning'>
     
             <Button
                  className="bg-yellow-600 mx-1"
                  variant="contained"
                  type="button"
                  color="warning"
                  onClick={ createParticipants }
                >
                  <Check /> Participate
                </Button>
      </Alert>

      <Stack direction={'row'}>
        <Stack direction={'column'} className='overflow-y-scroll items-center' sx={{ width: '100%'}}>
        <List className='w-full items-center'>
          <span>Participants: { participants?.length} Beers: {beers?.filter( _ => _.year.toString() === year).length}</span>
          {beers && beers.filter( _ => _.year.toString() === year).toSorted( (a,b) => a.day - b.day)?.map( beer => {
            const user = users?.find( u => u._id.toString() === beer.user.toString() );
            //const participant = participants?.filter( p => p.user === user?._id );
            console.log( 'User: ', user?.name);
           // console.log( participant?.length )


            return <ListItem key={beer._id.toString()} className='flex flex-row border-b'>
              <DayIcon day={beer.day} />
              <div className='flex flex-col'>
<div>{beer.beer} - {beer._id.toString()}</div>
              <div>{user?.name} {user?._id.toString()}</div>
              </div>
            </ListItem>
          })}

{/* 
          { participants?.flatMap(p => p.days.map((day, i) => ({ day, beer: p.beers[i], user: p.user, })))
            .sort((a, b) => a.day - b.day)
            .map( ( daybeeruser,i ) => {

              const participant = participants.find( p => p.days.includes(daybeeruser.day));
              const user = users?.find( u => u._id === participant?.user);
              const beer = beers?.find( b => b._id === daybeeruser.beer );
              return <ListItem component={'div'} key={i} className='w-full items-center'>
              <div className='flex flex-row gap-1 items-center w-full'>
                <DayIcon day={daybeeruser.day} />
                <UserAvatar user={user} />
                {beer && <BeerListItem beer={beer} /> }
              </div>
            </ListItem>;
            })
          
          
          } */}

          {/* 
          })} */}
        </List>
      </Stack>

      <Stack direction={'column'} className='items-center' sx={{ width: '100%'}}>
        <List className='w-full items-center'>
            {event && users && participants && beers && participants.map( (p,i) => {
            
            //const day = appConfig.MAX_EVENT_DAYS - event.days + i + 1;
            
            //const participant = participants.find( p => p.days.includes(day));
            // const participantBeer = participant?.beers
            //   .map( pBeerId => beers.find( _ => _._id === pBeerId ))
            //   .find( _ => _?.day === day);
            
            // const user = users.find( u => u._id === participant?.user);

            // console.log( day, participant, participantBeer, user );

            return <ListItem component={'div'} key={i} className='w-full items-center'>
              <div className='flex flex-row gap-1 items-center w-full border-b py-2'>
                {/* <DayIcon day={Math.random()} /> */}
                <div>
                  {p._id.toString()} {p.name}
                  <div className='flex flex-col'>
                    { p.beers.map( (b,i) => {
                        return <div className='flex flex-row gap-1'><DayIcon day={p.days[i]}/>{b.toString()}</div>
                    })}
                  </div>
                </div>
                {/* {JSON.stringify(p) } */}
              </div>
            </ListItem>
            })}
          </List>
      </Stack>
      </Stack>
      </CardContent>
    </Card>
  );
}
