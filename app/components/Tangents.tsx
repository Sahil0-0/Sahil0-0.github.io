"use client";

import { useState } from "react";
import { EditorialFilter } from "@/app/components/EditorialFilter";
import { Mixtape } from "@/app/components/Mixtape";
import { Photo } from "@/app/components/Photo";
import { PickList } from "@/app/components/PickList";
import { about, type TangentTab } from "@/app/config/about";

const tangents = about.tangents;
const tabs = Object.entries(tangents.tabs) as [TangentTab, string][];

export function Tangents() {
  const [tab, setTab] = useState<TangentTab>("mixtape");

  return (
    <>
      <EditorialFilter
        label={tangents.filter}
        options={tabs.map(([, label]) => label)}
        active={tangents.tabs[tab]}
        onChange={(label) => setTab(tabs.find(([, option]) => option === label)?.[0] ?? tab)}
      />
      <div className="mt-8">
        {tab === "mixtape" && <Mixtape albums={tangents.albums} />}
        {tab === "books" && (
          <ul className="grid grid-cols-2 gap-x-column gap-y-8 md:grid-cols-4 lg:grid-cols-5">
            {tangents.books.map((book) => (
              <li key={book.title}>
                <Photo
                  photo={{ src: book.cover, alt: book.title, caption: book.title, ratio: "tall", frost: ["br"] }}
                  sizes="(min-width: 1024px) 12rem, 50vw"
                  captionClass="text-quiet"
                />
              </li>
            ))}
          </ul>
        )}
        {tab === "shows" && <PickList picks={tangents.shows} />}
        {tab === "games" && <PickList picks={tangents.games} />}
      </div>
    </>
  );
}
