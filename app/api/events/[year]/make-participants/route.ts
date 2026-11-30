import connectDB from '@/lib/mongodb';
import Participant, { IParticipant } from '@/app/models/participant';
import { NextRequest, NextResponse } from "next/server";
import Beer, { IBeer } from '@/app/models/beer';
import { Types } from 'mongoose';
import Event, { IEvent } from '@/app/models/event';


export async function POST(req: NextRequest, route: { params: Promise<{ year: string }> }) {

  try {

    await connectDB();
    const json = await req.json();
    const { eventId, beers } = json as { eventId:Types.ObjectId, beers:Types.ObjectId[]  };

    console.log( eventId, beers );

    let event = await Event.findById<IEvent>( eventId );
    let msgs = [];
    for( let beerId of beers ) {
      let beer = await Beer.findById<IBeer>( beerId )!;
      console.log( `Beer ${beerId} - ${beer?.beer}`)

      if( !beer ) continue;
      const participant = await Participant.findOne<IParticipant>({
        name: beer.person,
        event: event?._id
      });

      if( participant ){
        participant.days.push( beer.day );
        participant.beers.push( beer._id );
        Participant.updateOne(participant);
        msgs.push(`Participant ${participant._id.toString()} updated`);
      }else{
        const p = await Participant.create({
          name: beer.person,
          days: [ beer.day ],
          beers: [ beer._id ],
          xmas: null,
          user: beer.user,
          event: eventId
        });
        msgs.push(`Participant ${p._id.toString()} created`);
      }
    }
    return NextResponse.json({msg: msgs}, { status: 200 });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ msg: ["Error updating Participant"], error }, { status: 500 });
  }
}
