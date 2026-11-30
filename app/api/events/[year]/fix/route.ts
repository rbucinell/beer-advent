import connectDB from '@/lib/mongodb';
import Participant, { IParticipant } from '@/app/models/participant';
import { NextRequest, NextResponse } from "next/server";
import Beer, { IBeer } from '@/app/models/beer';


export async function POST(req: NextRequest, route: { params: Promise<{ year: string }> }) {

  try {

    await connectDB();
    const json = await req.json();
    let { beerId, participantId } = json;
    beerId = (beerId as string).trim();
    participantId = (participantId as string).trim();
    
    console.log( 'FIX', beerId, participantId );

    //Ensure Inputs
    if (!beerId || !participantId) {
      return NextResponse.json({ msg: ["days or xmas is required"] }, { status: 400 });
    }

    const participant = await Participant.findById<IParticipant>(participantId);
    const beer = await Beer.findById<IBeer>( beerId );

    if( !participant || !beer ){
      return NextResponse.json({msg: "Cannot find Participant or Beer"}, { status: 400});
    }

    participant.days = participant.days.filter( _ => _ !== 0 );
    participant.days.push( beer.day );
    participant.user = beer.user;
    participant.name = beer.person;
    let cleanBeerArray = participant.beers.filter( _ => _ !== null || _ !== undefined );
    cleanBeerArray.push( beer._id );
    participant.beers = cleanBeerArray;
    await Participant.findByIdAndUpdate( participant._id, participant);

    return NextResponse.json({ msg: ["Partcipant Updated"] }, { status: 200 });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ msg: ["Error updating Participant"], error }, { status: 500 });
  }
}
