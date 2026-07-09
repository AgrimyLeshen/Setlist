import React from "react";
import {
  render,
  screen,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  MemoryRouter,
} from "react-router-dom";
import {
  describe,
  it,
  expect,
} from "vitest";

import ListContent from "../../ListContent";


const items = [
  {
    id: 1,
    title: "Zebra Song",
    type: "album",
    cover_medium: "zebra.jpg",
    genre: "Rock",
  },
  {
    id: 2,
    title: "Alpha Song",
    type: "single",
    cover_medium: "alpha.jpg",
    genre: "Pop",
  },
  {
    id: 3,
    title: "Metal Song",
    type: "ep",
    cover_medium: "metal.jpg",
    genre: "Heavy Metal",
  },
];



const renderComponent = (
  data = items
) => {

  return render(
    <ListContent items={data} />,
    {
      wrapper: MemoryRouter,
    }
  );

};



describe("ListContent", () => {



  it("renders all items initially", () => {


    renderComponent();



    expect(
      screen.getAllByRole("link")
    )
    .toHaveLength(3);

  });




  it("creates correct EntryPage links", () => {


    renderComponent();



    const links =
      screen.getAllByRole(
        "link"
      );



    expect(
      links[0]
    )
    .toHaveAttribute(
      "href",
      "/EntryPage/album/1"
    );



    expect(
      links[1]
    )
    .toHaveAttribute(
      "href",
      "/EntryPage/single/2"
    );

  });




  it("renders cover images", () => {


    renderComponent();



    const images =
      screen.getAllByRole(
        "img"
      );



    expect(images)
      .toHaveLength(3);



    expect(images[0])
      .toHaveAttribute(
        "src",
        "zebra.jpg"
      );

  });




  it("filters by type", async () => {


    renderComponent();



    const selects =
      screen.getAllByRole(
        "combobox"
      );



    const typeSelect =
      selects[0];



    await userEvent.selectOptions(
      typeSelect,
      "album"
    );



    expect(
      screen.getAllByRole(
        "link"
      )
    )
    .toHaveLength(1);



    expect(
      screen.getByRole(
        "link"
      )
    )
    .toHaveAttribute(
      "href",
      "/EntryPage/album/1"
    );

  });




  it("filters by genre", async () => {


    renderComponent();



    const selects =
      screen.getAllByRole(
        "combobox"
      );



    const genreSelect =
      selects[1];



    await userEvent.selectOptions(
      genreSelect,
      "Pop"
    );



    expect(
      screen.getAllByRole(
        "link"
      )
    )
    .toHaveLength(1);



    expect(
      screen.getByRole(
        "link"
      )
    )
    .toHaveAttribute(
      "href",
      "/EntryPage/single/2"
    );

  });


  it("sorts items alphabetically by title", async () => {


    renderComponent();


    const selects =
      screen.getAllByRole(
        "combobox"
      );


    const sortSelect =
      selects[2];


    await userEvent.selectOptions(
      sortSelect,
      "title"
    );


    const links =
      screen.getAllByRole(
        "link"
      );


    expect(
      links[0]
    )
    .toHaveAttribute(
      "href",
      "/EntryPage/single/2"
    );


    expect(
      links[1]
    )
    .toHaveAttribute(
      "href",
      "/EntryPage/ep/3"
    );


    expect(
      links[2]
    )
    .toHaveAttribute(
      "href",
      "/EntryPage/album/1"
    );

  });


  it("shows no links when items are empty", () => {


    renderComponent([]);

    expect(
      screen.queryAllByRole(
        "link"
      )
    )
    .toHaveLength(0);

  });


  it("keeps all items when filter is all", async () => {

    renderComponent();

    const selects =
      screen.getAllByRole(
        "combobox"
      );

    await userEvent.selectOptions(
      selects[0],
      "all"
    );

    expect(
      screen.getAllByRole(
        "link"
      )
    )
    .toHaveLength(3);
  });

});