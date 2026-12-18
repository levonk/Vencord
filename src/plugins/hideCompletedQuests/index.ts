/*
 * Vencord, a modification for Discord's desktop app
 * Copyright (c) 2026 Vendicated and contributors
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
*/

import { Devs } from "@utils/constants";
import definePlugin from "@utils/types";

interface Quest {
    userStatus?: {
        completedAt?: string | null;
    } | null;
}

export default definePlugin({
    name: "HideCompletedQuests",
    authors: [Devs.levonk],
    description: "Adds a filter to the Quests page that hides completed quests.",
    patches: [
        {
            find: "reward_virtual_currency",
            replacement: [
                // Teach Discord's quest filter parser about the completion filter
                {
                    match: /(function \i\((\i)\)\{)(?=return Object\.values\(\i\)\.includes\(\2\)\?\{group:"task",filter:\2\})/,
                    replace: "$1if(\"hide_completed\"===$2)return{group:\"completion\",filter:$2};"
                },
                // Render the completion filter group after Discord's built-in groups
                {
                    match: /\["reward","task"\]/,
                    replace: "[\"reward\",\"task\",\"completion\"]"
                },
                {
                    match: /\{group:"reward",filter:"reward_in_game"\}\],"group"\)/,
                    replace: "{group:\"reward\",filter:\"reward_in_game\"},{group:\"completion\",filter:\"hide_completed\"}],\"group\")"
                }
            ]
        },
        {
            find: "has no rewards configured",
            replacement: [
                {
                    match: /(fx:function\(\i\)\{switch\(\i\)\{)(?=case"reward":)/,
                    replace: "$1case\"completion\":return\"Completion\";"
                },
                {
                    match: /(up:function\(\i\)\{switch\(\i\)\{)(?=case\s*\i\.\i\.\i:)/,
                    replace: "$1case\"hide_completed\":return\"Hide completed\";"
                }
            ]
        },
        {
            find: "use_filtered_quests",
            replacement: {
                match: /(switch\(\i\)\{)(?=case"task":return\s*\i;case"reward":return\s*\i)/,
                replace: "$1case\"completion\":return $self.isQuestVisibleForCompletionFilter;"
            }
        }
    ],

    isQuestVisibleForCompletionFilter(quest: Quest, filter: string) {
        return filter !== "hide_completed" || quest?.userStatus?.completedAt == null;
    }
});
