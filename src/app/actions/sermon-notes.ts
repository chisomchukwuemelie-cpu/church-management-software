"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function saveSermonNote({
    mediaId,
    memberId,
    content,
    timestamp
}: {
    mediaId: string;
    memberId: string;
    content: string;
    timestamp: number;
}) {
    try {
        const note = await prisma.sermonNote.create({
            data: {
                mediaId,
                memberId,
                content,
                timestamp
            }
        });

        revalidatePath(`/app/sermons`);
        return { success: true, note };
    } catch (error) {
        console.error("Error saving sermon note:", error);
        return { success: false, error: "Failed to save note" };
    }
}

export async function getSermonNotes(mediaId: string, memberId: string) {
    try {
        const notes = await prisma.sermonNote.findMany({
            where: {
                mediaId,
                memberId
            },
            orderBy: {
                timestamp: 'asc'
            }
        });

        return notes;
    } catch (error) {
        console.error("Error fetching sermon notes:", error);
        return [];
    }
}

export async function deleteSermonNote(id: string) {
    try {
        await prisma.sermonNote.delete({
            where: { id }
        });

        revalidatePath(`/app/sermons`);
        return { success: true };
    } catch (error) {
        console.error("Error deleting sermon note:", error);
        return { success: false, error: "Failed to delete note" };
    }
}
